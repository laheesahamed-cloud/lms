import { readScopeRows } from '../../common/auth/subscription-scope';
import { AccessClaims, looksLikeAccessToken, signAccessToken, verifyAccessToken } from '../../common/auth/access-token';
import { setFullFeatureAccess, userFromAccessToken } from '../../common/auth/token-user';
import { rememberStudent, rememberTokenScope, requestContext } from '../../common/auth/subscription-scope';
import { BadRequestException, HttpException, HttpStatus, Inject, Injectable, Logger, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { randomBytes, randomInt, createPublicKey, verify as cryptoVerify } from 'crypto';
import * as bcrypt from 'bcryptjs';
import * as nodemailer from 'nodemailer';
import { DATABASE_CONNECTION } from '../../database/database.tokens';
import { sqlPlaceholders } from '../../database/sql-safety';
import { decryptSecret } from '../../common/utils/ai-provider.utils';
import { DEFAULT_SUBSCRIPTION_FEATURES } from '../plans/subscription-catalog';
import { forgetSessionToken, forgetUserCache, forgetUserSessions, getCachedResolved, getCachedSession, setCachedResolved, setCachedSession } from './session-cache';
import { ADMIN_SESSION_TTL_DAYS, SESSION_TTL_DAYS, createSessionExpiry, extractBearerToken, hashSessionToken, isValidSessionTokenFormat } from './auth-token.util';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { GoogleLoginDto } from './dto/google-login.dto';
import { GoogleCodeLoginDto } from './dto/google-code-login.dto';
import { AppleLoginDto } from './dto/apple-login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { PAYER_EMAIL_TABLES } from '../schema/schema-sync.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailOtpDto } from './dto/verify-email-otp.dto';
import { ResendEmailOtpDto } from './dto/resend-email-otp.dto';
import { effectivePermissions, isStaffRole, UserRole } from './role-permissions';
import { bumpUserCounter, countNewSubscription, trackSubscriptionChange } from '../../common/utils/admin-counters';

type UserRow = RowDataPacket & {
  id: number;
  full_name: string;
  email: string;
  password: string;
  role: UserRole;
  permissions?: string | null;
  status: 'active' | 'inactive';
  avatar_key?: string | null;
  needs_profile_setup?: number | string | null;
  session_token?: string | null;
  session_expires_at?: string | Date | null;
  password_reset_token?: string | null;
  password_reset_expires_at?: string | Date | null;
  email_verified?: number | string | null;
  email_otp_code?: string | null;
  email_otp_expires_at?: string | Date | null;
  email_otp_attempts?: number | string | null;
  email_otp_last_sent_at?: string | Date | null;
};

type SubscriptionAccessRow = RowDataPacket & {
  plan_name: string | null;
  subscription_status: string | null;
};

type SettingRow = RowDataPacket & {
  setting_key: string;
  setting_value: string | null;
};

type GoogleTokenInfo = {
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: string | boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  error?: string;
  error_description?: string;
};

type AppleTokenInfo = {
  sub: string;
  email: string;
  email_verified: boolean;
};

type AppleJwk = {
  kty: string;
  kid: string;
  use?: string;
  alg?: string;
  n: string;
  e: string;
};

type GoogleTokenResponse = {
  id_token?: string;
  access_token?: string;
  expires_in?: number;
  token_type?: string;
  scope?: string;
  refresh_token?: string;
  error?: string;
  error_description?: string;
};

type AuthUser = Pick<
  UserRow,
  'id' | 'full_name' | 'email' | 'role' | 'permissions' | 'status' | 'avatar_key' | 'needs_profile_setup'
>;

const ALLOWED_AVATAR_KEYS = new Set(['blue-tie', 'teal-coat', 'pink-necklace', 'violet-scarf', 'amber-coat', 'cyan-necklace']);
const PASSWORD_RESET_TTL_MINUTES = 30;
const EMAIL_OTP_TTL_MINUTES = 10;
const EMAIL_OTP_MAX_ATTEMPTS = 5;
const EMAIL_OTP_RESEND_COOLDOWN_SECONDS = 60;
const SMTP_SETTING_KEYS = {
  enabled: 'smtp_enabled',
  host: 'smtp_host',
  port: 'smtp_port',
  security: 'smtp_security',
  username: 'smtp_username',
  password: 'smtp_password',
  fromName: 'smtp_from_name',
  fromEmail: 'smtp_from_email',
  publicUrl: 'smtp_public_url',
  subject: 'smtp_reset_subject',
  heading: 'smtp_reset_heading',
  intro: 'smtp_reset_intro',
  buttonLabel: 'smtp_reset_button_label',
  footer: 'smtp_reset_footer',
} as const;
const LEGACY_SMTP_BRAND_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bERPM LMS\b/g, 'xyndrome'],
  [/\bERPM\b/g, 'xyndrome'],
];

// Sign-in guessing guard, per ACCOUNT (the per-IP limit in main.ts only slows one
// address; this stops a slow or spread-out guess against a single account).
// Counted by email whether or not it exists, so the response gives nothing away.
const LOGIN_FAILURE_LIMIT = 10;
const LOGIN_FAILURE_WINDOW_MS = 15 * 60_000;
const LOGIN_LOCK_MS = 15 * 60_000;
const LOGIN_FAILURE_MAP_MAX = 5000;

// Compared against when the email is unknown, so that path does the same work as
// a wrong password and cannot be told apart by how long it takes.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('not-a-real-password', 10);

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  // Per process and lost on restart: it slows guessing, it is not the only defence.
  private readonly loginFailures = new Map<string, { count: number; firstAt: number; lockedUntil: number }>();

  private assertLoginNotLocked(email: string) {
    const entry = this.loginFailures.get(email);
    if (!entry || entry.lockedUntil <= Date.now()) return;
    const minutes = Math.max(1, Math.ceil((entry.lockedUntil - Date.now()) / 60_000));
    throw new HttpException(
      `Too many failed sign-in attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}, or reset your password.`,
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  private recordLoginFailure(email: string) {
    const now = Date.now();
    if (this.loginFailures.size > LOGIN_FAILURE_MAP_MAX) {
      for (const [key, value] of this.loginFailures) {
        if (value.lockedUntil <= now && now - value.firstAt > LOGIN_FAILURE_WINDOW_MS) this.loginFailures.delete(key);
      }
    }
    const current = this.loginFailures.get(email);
    const entry = current && now - current.firstAt <= LOGIN_FAILURE_WINDOW_MS
      ? current
      : { count: 0, firstAt: now, lockedUntil: 0 };
    entry.count += 1;
    if (entry.count >= LOGIN_FAILURE_LIMIT) {
      entry.lockedUntil = now + LOGIN_LOCK_MS;
      entry.count = 0;
      entry.firstAt = now;
      this.logger.warn(`Sign-in locked for ${LOGIN_LOCK_MS / 60_000} minutes after repeated failures on one account`);
    }
    this.loginFailures.set(email, entry);
  }

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Pool,
    private readonly configService: ConfigService
  ) {
    // The full feature list a token's "all" stands for (token-user.ts).
    setFullFeatureAccess(AuthService.fullFeatureAccess());
  }

  async login(loginDto: LoginDto) {
    const email = loginDto.email.trim().toLowerCase();
    this.assertLoginNotLocked(email);
    const [rows] = await this.db.execute<UserRow[]>(
      'SELECT id, full_name, email, password, role, permissions, status, avatar_key, needs_profile_setup, email_verified FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1',
      [email]
    );

    const user = rows[0];

    const submittedPassword = loginDto.password;
    // An unknown email still pays for a hash comparison (see DUMMY_PASSWORD_HASH).
    const passwordMatches = await bcrypt
      .compare(submittedPassword, user?.password || DUMMY_PASSWORD_HASH)
      .catch(() => false);

    if (!user || !passwordMatches) {
      this.recordLoginFailure(email);
      throw new UnauthorizedException('Invalid email or password');
    }
    this.loginFailures.delete(email);

    if (isStaffRole(user.role) && user.status !== 'active') {
      throw new UnauthorizedException('Your admin account is not active right now');
    }

    // Onboarding email verification: a student whose email is not yet verified
    // gets a fresh 6-digit code and NO session until they confirm it.
    if (user.role === 'student' && !this.isEmailVerified(user)) {
      return this.beginEmailVerification(user);
    }

    const sessionToken = randomBytes(32).toString('hex');
    const sessionTtlDays = isStaffRole(user.role) ? ADMIN_SESSION_TTL_DAYS : SESSION_TTL_DAYS;
    await this.db.execute('UPDATE users SET session_token = ?, session_expires_at = ? WHERE id = ?', [
      hashSessionToken(sessionToken),
      createSessionExpiry(sessionTtlDays),
      user.id,
    ]);
    forgetUserSessions(user.id);

    return {
      ok: true,
      sessionToken,
      ...(await this.issueAccessToken(user, hashSessionToken(sessionToken))),
      sessionTtlDays,
      redirectPath: this.getRedirectPath(user.role, user.status),
      user: await this.serializeUser(user),
    };
  }

  async register(registerDto: RegisterDto) {
    const fullName = registerDto.fullName.trim();
    const email = registerDto.email.trim().toLowerCase();
    const country = registerDto.universityCountry.trim();
    const university = registerDto.university.trim();
    if (country.length < 2 || university.length < 2) {
      throw new BadRequestException('Choose your university\'s country and enter its name');
    }

    if (registerDto.password !== registerDto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    if (!registerDto.acceptedTerms) {
      throw new BadRequestException('Please accept the terms and conditions');
    }

    const [existing] = await this.db.execute<RowDataPacket[]>('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      throw new BadRequestException('An account with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // New self-signup students start unverified (email_verified = 0) and must
    // confirm a 6-digit code before any session is issued.
    const [result] = await this.db.execute<ResultSetHeader>(
      'INSERT INTO users (full_name, email, password, role, status, email_verified, university_country, university) VALUES (?, ?, ?, ?, ?, 0, ?, ?)',
      [fullName, email, hashedPassword, 'student', 'active', country, university]
    );
    await bumpUserCounter(this.db, 'student', 'active', 1); // 10.57

    await this.assignDefaultEntryPlan(result.insertId);

    return this.beginEmailVerification({
      id: result.insertId,
      full_name: fullName,
      email,
      role: 'student',
      status: 'active',
    } as UserRow);
  }

  async loginWithGoogle(googleLoginDto: GoogleLoginDto) {
    const profile = await this.verifyGoogleCredential(googleLoginDto.credential);
    return this.loginWithGoogleProfile(profile);
  }

  async loginWithGoogleCode(
    googleCodeLoginDto: GoogleCodeLoginDto,
    context: { origin?: string; requestedWith?: string } = {}
  ) {
    if (String(context.requestedWith || '').toLowerCase() !== 'xmlhttprequest') {
      throw new BadRequestException('Google sign-in request is invalid');
    }

    const redirectUri = this.resolveGoogleCodeRedirectUri(googleCodeLoginDto.redirectUri || context.origin);
    const idToken = await this.exchangeGoogleAuthorizationCode(googleCodeLoginDto.code, redirectUri);
    const profile = await this.verifyGoogleCredential(idToken);
    return this.loginWithGoogleProfile(profile);
  }

  private async loginWithGoogleProfile(profile: GoogleTokenInfo) {
    const email = String(profile.email || '').trim().toLowerCase();
    const fullName = this.getGoogleDisplayName(profile);

    const [rows] = await this.db.execute<UserRow[]>(
      'SELECT id, full_name, email, password, role, status, avatar_key, needs_profile_setup FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1',
      [email]
    );

    let user = rows[0];
    if (!user) {
      const randomPassword = await bcrypt.hash(`google:${profile.sub}:${randomBytes(16).toString('hex')}`, 10);
      // needs_profile_setup = 1 ONLY here, inside the branch that creates the
      // row. A returning student takes the other branch and is never flagged,
      // which is what keeps the welcome screen off every later sign-in — on
      // this device or any other.
      const [result] = await this.db.execute<ResultSetHeader>(
        'INSERT INTO users (full_name, email, password, role, status, needs_profile_setup) VALUES (?, ?, ?, ?, ?, 1)',
        [fullName, email, randomPassword, 'student', 'active']
      );
      await bumpUserCounter(this.db, 'student', 'active', 1); // 10.57
      await this.assignDefaultEntryPlan(result.insertId);
      user = {
        id: result.insertId,
        full_name: fullName,
        email,
        password: randomPassword,
        role: 'student',
        status: 'active',
        needs_profile_setup: 1,
      } as UserRow;
    }

    if (isStaffRole(user.role) && user.status !== 'active') {
      throw new UnauthorizedException('Your admin account is not active right now');
    }

    // Google guarantees a verified email, so these accounts skip the OTP step and
    // are flagged verified for any future email/password logins.
    const sessionToken = randomBytes(32).toString('hex');
    const sessionTtlDays = isStaffRole(user.role) ? ADMIN_SESSION_TTL_DAYS : SESSION_TTL_DAYS;
    await this.db.execute('UPDATE users SET session_token = ?, session_expires_at = ?, email_verified = 1 WHERE id = ?', [
      hashSessionToken(sessionToken),
      createSessionExpiry(sessionTtlDays),
      user.id,
    ]);
    forgetUserSessions(user.id);

    return {
      ok: true,
      sessionToken,
      ...(await this.issueAccessToken(user, hashSessionToken(sessionToken))),
      sessionTtlDays,
      redirectPath: this.getRedirectPath(user.role, user.status),
      user: await this.serializeUser(user),
    };
  }

  async loginWithApple(appleLoginDto: AppleLoginDto) {
    const profile = await this.verifyAppleCredential(appleLoginDto.identityToken);
    return this.loginWithAppleProfile(profile, appleLoginDto.fullName);
  }

  private async loginWithAppleProfile(profile: AppleTokenInfo, providedName?: string) {
    const email = String(profile.email || '').trim().toLowerCase();
    if (!email) {
      // Native Sign in with Apple always includes the email claim; without it we
      // can't match or create an account (the users table keys on email).
      throw new UnauthorizedException('Apple sign-in did not provide an email');
    }
    const fallbackName = email.includes('@') ? email.split('@')[0] : 'Student';
    const fullName = (providedName || '').trim() || fallbackName;

    const [rows] = await this.db.execute<UserRow[]>(
      'SELECT id, full_name, email, password, role, status, avatar_key, needs_profile_setup FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1',
      [email]
    );

    let user = rows[0];
    if (!user) {
      const randomPassword = await bcrypt.hash(`apple:${profile.sub}:${randomBytes(16).toString('hex')}`, 10);
      // needs_profile_setup = 1 ONLY here, inside the branch that creates the
      // row. A returning student takes the other branch and is never flagged,
      // which is what keeps the welcome screen off every later sign-in — on
      // this device or any other.
      const [result] = await this.db.execute<ResultSetHeader>(
        'INSERT INTO users (full_name, email, password, role, status, needs_profile_setup) VALUES (?, ?, ?, ?, ?, 1)',
        [fullName, email, randomPassword, 'student', 'active']
      );
      await bumpUserCounter(this.db, 'student', 'active', 1); // 10.57
      await this.assignDefaultEntryPlan(result.insertId);
      user = {
        id: result.insertId,
        full_name: fullName,
        email,
        password: randomPassword,
        role: 'student',
        status: 'active',
        needs_profile_setup: 1,
      } as UserRow;
    }

    if (isStaffRole(user.role) && user.status !== 'active') {
      throw new UnauthorizedException('Your admin account is not active right now');
    }

    // Apple verifies the email itself, so these accounts skip the OTP step and are
    // flagged verified for any future email/password logins (mirrors Google).
    const sessionToken = randomBytes(32).toString('hex');
    const sessionTtlDays = isStaffRole(user.role) ? ADMIN_SESSION_TTL_DAYS : SESSION_TTL_DAYS;
    await this.db.execute('UPDATE users SET session_token = ?, session_expires_at = ?, email_verified = 1 WHERE id = ?', [
      hashSessionToken(sessionToken),
      createSessionExpiry(sessionTtlDays),
      user.id,
    ]);
    forgetUserSessions(user.id);

    return {
      ok: true,
      sessionToken,
      ...(await this.issueAccessToken(user, hashSessionToken(sessionToken))),
      sessionTtlDays,
      redirectPath: this.getRedirectPath(user.role, user.status),
      user: await this.serializeUser(user),
    };
  }

  /** Apple's published signing keys (JWKS), cached for 6h. */
  private appleKeysCache: { keys: AppleJwk[]; fetchedAt: number } | null = null;

  private async getAppleSigningKeys(): Promise<AppleJwk[]> {
    const now = Date.now();
    if (this.appleKeysCache && now - this.appleKeysCache.fetchedAt < 6 * 60 * 60 * 1000) {
      return this.appleKeysCache.keys;
    }
    const response = await fetch('https://appleid.apple.com/auth/keys');
    if (!response.ok) {
      throw new UnauthorizedException('Could not verify Apple sign-in right now');
    }
    const data = (await response.json()) as { keys?: AppleJwk[] };
    const keys = Array.isArray(data.keys) ? data.keys : [];
    this.appleKeysCache = { keys, fetchedAt: now };
    return keys;
  }

  private getAppleAllowedAudiences(): string[] {
    const configured = String(
      this.configService.get<string>('APPLE_CLIENT_IDS') ||
        this.configService.get<string>('APPLE_BUNDLE_ID') ||
        'app.xyndrome.lk'
    )
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    return configured.length ? configured : ['app.xyndrome.lk'];
  }

  /**
   * Verifies a native Sign in with Apple identity token end-to-end using Apple's
   * public JWKS — no third-party JWT dependency (Node's built-in crypto only).
   * Checks the RS256 signature plus the issuer, audience (app bundle id) and
   * expiry claims before trusting the email/sub.
   */
  private async verifyAppleCredential(identityToken: string): Promise<AppleTokenInfo> {
    const parts = String(identityToken || '').split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Invalid Apple identity token');
    }

    let header: any;
    let payload: any;
    try {
      header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
      payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    } catch {
      throw new UnauthorizedException('Invalid Apple identity token');
    }

    if (header?.alg !== 'RS256' || !header?.kid) {
      throw new UnauthorizedException('Unexpected Apple identity token format');
    }

    const keys = await this.getAppleSigningKeys();
    const jwk = keys.find((key) => key.kid === header.kid);
    if (!jwk) {
      throw new UnauthorizedException('Apple signing key not found');
    }

    const publicKey = createPublicKey({ key: jwk as any, format: 'jwk' });
    const signedContent = Buffer.from(`${parts[0]}.${parts[1]}`);
    const signature = Buffer.from(parts[2], 'base64url');
    const signatureValid = cryptoVerify('RSA-SHA256', signedContent, publicKey, signature);
    if (!signatureValid) {
      throw new UnauthorizedException('Apple identity token signature is invalid');
    }

    if (payload.iss !== 'https://appleid.apple.com') {
      throw new UnauthorizedException('Apple identity token issuer mismatch');
    }
    if (!this.getAppleAllowedAudiences().includes(String(payload.aud || ''))) {
      throw new UnauthorizedException('Apple identity token audience mismatch');
    }
    if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) {
      throw new UnauthorizedException('Apple identity token has expired');
    }

    return {
      sub: String(payload.sub || ''),
      email: String(payload.email || ''),
      email_verified: payload.email_verified === true || payload.email_verified === 'true',
    };
  }

  async me(authorization?: string) {
    const user = await this.findUserByToken(this.extractToken(authorization));

    return {
      ok: true,
      user: await this.serializeUser(user),
      redirectPath: this.getRedirectPath(user.role, user.status),
    };
  }

  /**
   * 2026-12-05: note when and where (app or web) a user last signed in, for the
   * admin student page. One UPDATE by primary key per sign-in; never awaited by
   * the sign-in reply and never allowed to fail it.
   */
  recordSignIn(userId: number, client: 'app' | 'web') {
    if (!Number.isFinite(userId) || userId <= 0) return;
    this.db.execute('UPDATE users SET last_login_at = NOW(), last_login_client = ? WHERE id = ?', [client, userId])
      .catch((error: any) => this.logger.warn(`Sign-in note skipped: ${error?.message || error}`));
  }

  async logout(authorization?: string) {
    const token = extractBearerToken(authorization);
    if (token && looksLikeAccessToken(token)) {
      const result = verifyAccessToken(token);
      if (result.ok) {
        await this.db.execute('UPDATE users SET session_token = NULL, session_expires_at = NULL WHERE id = ? AND session_token = ?', [result.claims.sub, result.claims.sid]);
        forgetSessionToken(result.claims.sid);
      }
    } else if (isValidSessionTokenFormat(token)) {
      await this.db.execute('UPDATE users SET session_token = NULL, session_expires_at = NULL WHERE session_token = ?', [hashSessionToken(token)]);
      forgetSessionToken(hashSessionToken(token));
    }

    return {
      ok: true,
    };
  }

  async deleteAccount(authorization?: string) {
    const user = await this.findUserFresh(this.extractToken(authorization));

    if (isStaffRole(user.role)) {
      throw new BadRequestException('Staff accounts cannot be self-deleted here');
    }

    await this.softDeleteUser(user.id, 'self_service');

    return {
      ok: true,
      message: 'Your account has been deleted.',
    };
  }

  /**
   * Soft delete (a student's own account deletion, and an admin's user delete):
   * keep the row and its history (subscriptions, payments, attempts), but
   * anonymize personal data, lock the login and end sessions, cancel active
   * subscriptions, and keep the payer's address on payment records.
   */
  async softDeleteUser(userId: number, reason: 'self_service' | 'admin') {
    const [rows] = await this.db.execute<UserRow[]>('SELECT id, email, role, status FROM users WHERE id = ? AND deleted_at IS NULL LIMIT 1', [userId]);
    const target = rows[0];
    if (!target) throw new NotFoundException('User not found');
    // Soft delete: keep the row (and its history) but anonymize personal data and
    // lock the login. deleted_at marks it as deleted — kept separate from `status`,
    // which is the approval (active/inactive) state.
    const scrambledEmail = `deleted+${target.id}-${randomBytes(6).toString('hex')}@deleted.invalid`;
    const lockedPassword = await bcrypt.hash(`deleted:${randomBytes(16).toString('hex')}`, 10);

    // One transaction: the account is either fully deleted or not at all. A
    // half-done deletion would leave an account that cannot log in but still
    // owns its Apple subscription, which is precisely the state that locks a
    // paying customer out of the purchase they are still being charged for.
    const connection = await this.db.getConnection();
    try {
      await connection.beginTransaction();

      // Payment records keep the payer's address after the account is gone
      // (accounting and refund queries still need to say who paid), so copy it
      // onto them BEFORE the users row is scrambled below. Apple purchases are
      // left out on purpose: iap_transactions is not in PAYER_EMAIL_TABLES and
      // keeps no address. The new account a person may open with the same
      // address is a different user id and sees none of this.
      for (const table of PAYER_EMAIL_TABLES) {
        try {
          await connection.execute(
            `UPDATE ${table} SET payer_email = ? WHERE user_id = ? AND payer_email IS NULL`,
            [target.email, target.id]
          );
        } catch (error) {
          // A table that was never created has no rows to keep. Anything else
          // (e.g. the column missing) must fail the whole deletion rather than
          // quietly lose the address.
          if ((error as { errno?: number }).errno !== 1146) throw error;
        }
      }

      await connection.execute(
        `UPDATE users
         SET full_name = 'Deleted user',
             email = ?,
             password = ?,
             avatar_key = NULL,
             session_token = NULL,
             session_expires_at = NULL,
             password_reset_token = NULL,
             password_reset_expires_at = NULL,
             university_country = NULL,
             university = NULL,
             last_login_client = NULL,
             deleted_at = NOW()
         WHERE id = ?`,
        [scrambledEmail, lockedPassword, target.id]
      );
      // Their phones must stop getting notifications (the /delete-account page
      // promises the account is gone). Tokens are only useful while signed in.
      await connection.execute('DELETE FROM native_push_tokens WHERE user_id = ?', [target.id]);
      forgetUserSessions(target.id);
      await bumpUserCounter(connection, target.role, target.status, -1); // 10.57

      // Close out their subscriptions. The account cannot sign in again, so
      // leaving rows 'active' only misreports who is subscribed.
      await trackSubscriptionChange(connection, "user_id = ? AND status IN ('active', 'pending')", [target.id], () =>
        connection.execute(
          `UPDATE user_subscriptions
           SET status = 'cancelled'
           WHERE user_id = ? AND status IN ('active', 'pending')`,
          [target.id]
        ));

      // 10.41: no deletion audit row is kept (user decision).
      void reason;

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  }

  private canExposeDevResetToken(shouldSendEmail: boolean) {
    const nodeEnv = this.configService.get<string>('NODE_ENV') || 'development';
    const exposeDevResetToken =
      String(this.configService.get<string>('EXPOSE_DEV_RESET_TOKEN') || '').toLowerCase() === 'true';
    return nodeEnv !== 'production' && !shouldSendEmail && exposeDevResetToken;
  }

  async requestPasswordReset(forgotPasswordDto: ForgotPasswordDto) {
    const email = forgotPasswordDto.email.trim().toLowerCase();
    let [rows] = await this.db.execute<UserRow[]>(
      'SELECT id, email FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (!rows.length) {
      [rows] = await this.db.execute<UserRow[]>(
        'SELECT id, email FROM users WHERE LOWER(TRIM(email)) = ? LIMIT 1',
        [email]
      );
    }

    const user = rows[0];
    if (!user) {
      return {
        ok: true,
        message: 'If an account exists for that email, a reset link is ready.',
      };
    }

    const resetToken = randomBytes(32).toString('hex');
    await this.db.execute(
      `UPDATE users
       SET password_reset_token = ?,
           password_reset_expires_at = DATE_ADD(NOW(), INTERVAL ? MINUTE)
       WHERE id = ?`,
      [hashSessionToken(resetToken), PASSWORD_RESET_TTL_MINUTES, user.id]
    );

    const smtpSettings = await this.getPasswordResetSmtpSettings();
    const resetPath = `/auth/reset-password?token=${resetToken}`;
    const resetUrl = `${smtpSettings.publicUrl.replace(/\/+$/, '')}${resetPath}`;
    const shouldSendEmail = smtpSettings.enabled && smtpSettings.configured;
    const canExposeLocalResetLink = this.canExposeDevResetToken(shouldSendEmail);
    if (!shouldSendEmail) {
      this.logger.warn(
        `Password reset email skipped for user ${user.id}: SMTP ${smtpSettings.enabled ? 'incomplete' : 'disabled'}`
      );
    }
    const emailSent = shouldSendEmail
      ? await this.sendPasswordResetEmail({
          to: user.email,
          resetUrl,
          settings: smtpSettings,
        }).catch((error) => {
          const errorCode = String(error?.code || error?.responseCode || error?.name || 'email_error');
          this.logger.warn(`Password reset email failed for user ${user.id}: ${errorCode}`);
          return false;
        })
      : false;

    return {
      ok: true,
      message: emailSent
        ? 'Password reset email sent. Check your inbox.'
        : shouldSendEmail
          ? 'If an account exists for that email, a reset link is ready.'
          : canExposeLocalResetLink
            ? 'Password reset link created.'
            : 'If an account exists for that email, a reset link is ready.',
      emailSent,
      resetToken: canExposeLocalResetLink ? resetToken : undefined,
      resetPath: canExposeLocalResetLink ? resetPath : undefined,
      expiresInMinutes: PASSWORD_RESET_TTL_MINUTES,
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    if (resetPasswordDto.newPassword !== resetPasswordDto.confirmPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    const [rows] = await this.db.execute<UserRow[]>(
      `SELECT id, password_reset_token, password_reset_expires_at
       FROM users
       WHERE password_reset_token = ?
         AND password_reset_expires_at > NOW()
       LIMIT 1`,
      [hashSessionToken(resetPasswordDto.token.trim())]
    );

    const user = rows[0];
    if (!user) {
      throw new BadRequestException('Reset link is invalid or has expired');
    }

    const hashedPassword = await bcrypt.hash(resetPasswordDto.newPassword, 10);
    await this.db.execute(
      `UPDATE users
       SET password = ?,
           password_reset_token = NULL,
           password_reset_expires_at = NULL,
           session_token = NULL,
           session_expires_at = NULL
       WHERE id = ?`,
      [hashedPassword, user.id]
    );
    forgetUserSessions(user.id);

    return {
      ok: true,
      message: 'Password updated. You can sign in with your new password.',
    };
  }

  // ── Onboarding email OTP verification ────────────────────────────────────────

  private isEmailVerified(user: Pick<UserRow, 'email_verified'>) {
    // Default to verified when the flag is absent (older schema / non-students) so
    // we never lock anyone out; only an explicit 0/false counts as unverified.
    const raw = String(user.email_verified ?? '1').trim().toLowerCase();
    return !['0', '', 'false', 'no'].includes(raw);
  }

  /**
   * The verification code is echoed in the response ONLY when this process says,
   * explicitly, that it's a development or test run. It used to be "anything but
   * production", which meant a server with NODE_ENV unset (as production was)
   * handed the code to whoever asked whenever an email failed to send — the
   * verification then proves nothing. Unset or unknown now fails closed.
   */
  private devOtpEchoAllowed() {
    const env = String(this.configService.get<string>('NODE_ENV') || '').trim().toLowerCase();
    return env === 'development' || env === 'test';
  }

  private async beginEmailVerification(user: UserRow) {
    const { emailSent, code } = await this.issueEmailOtp(user);
    const exposeDevCode = !emailSent && this.devOtpEchoAllowed();
    return {
      ok: true,
      emailVerificationRequired: true,
      email: user.email,
      emailSent,
      expiresInMinutes: EMAIL_OTP_TTL_MINUTES,
      message: emailSent
        ? `We sent a 6-digit verification code to ${user.email}.`
        : 'Enter the 6-digit verification code to continue.',
      ...(exposeDevCode ? { devCode: code } : {}),
    };
  }

  private async issueEmailOtp(user: Pick<UserRow, 'id' | 'email'>) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    await this.db.execute(
      `UPDATE users
       SET email_otp_code = ?,
           email_otp_expires_at = DATE_ADD(NOW(), INTERVAL ? MINUTE),
           email_otp_attempts = 0,
           email_otp_last_sent_at = NOW()
       WHERE id = ?`,
      [hashSessionToken(code), EMAIL_OTP_TTL_MINUTES, user.id]
    );

    const settings = await this.getPasswordResetSmtpSettings();
    const shouldSendEmail = settings.enabled && settings.configured;
    if (!shouldSendEmail) {
      this.logger.warn(`Email OTP not sent for user ${user.id}: SMTP ${settings.enabled ? 'incomplete' : 'disabled'}`);
      return { emailSent: false, code };
    }

    const emailSent = await this.sendEmailVerificationOtp({ to: user.email, code, settings }).catch((error) => {
      const errorCode = String(error?.code || error?.responseCode || error?.name || 'email_error');
      this.logger.warn(`Email OTP send failed for user ${user.id}: ${errorCode}`);
      return false;
    });
    return { emailSent, code };
  }

  async verifyEmailOtp(verifyEmailOtpDto: VerifyEmailOtpDto) {
    const email = verifyEmailOtpDto.email.trim().toLowerCase();
    const code = String(verifyEmailOtpDto.code || '').trim();

    const [rows] = await this.db.execute<UserRow[]>(
      `SELECT id, full_name, email, password, role, status, avatar_key, needs_profile_setup,
              email_verified, email_otp_code, email_otp_expires_at, email_otp_attempts
       FROM users
       WHERE email = ? AND deleted_at IS NULL
       LIMIT 1`,
      [email]
    );
    const user = rows[0];
    if (!user) {
      throw new BadRequestException('Verification code is invalid or has expired');
    }

    // Idempotent: an already-verified account (e.g. a double submit) just gets a session.
    if (this.isEmailVerified(user)) {
      return this.issueSessionForUser(user);
    }

    const attempts = Number(user.email_otp_attempts || 0);
    if (attempts >= EMAIL_OTP_MAX_ATTEMPTS) {
      throw new BadRequestException('Too many attempts. Request a new code and try again.');
    }

    const expiresAt = user.email_otp_expires_at ? new Date(user.email_otp_expires_at) : null;
    const expired = !user.email_otp_code || !expiresAt || expiresAt.getTime() <= Date.now();
    if (expired) {
      throw new BadRequestException('Verification code is invalid or has expired');
    }

    if (hashSessionToken(code) !== user.email_otp_code) {
      await this.db.execute('UPDATE users SET email_otp_attempts = email_otp_attempts + 1 WHERE id = ?', [user.id]);
      const remaining = Math.max(0, EMAIL_OTP_MAX_ATTEMPTS - (attempts + 1));
      throw new BadRequestException(
        remaining > 0
          ? `Incorrect code. ${remaining} attempt${remaining === 1 ? '' : 's'} left.`
          : 'Incorrect code. Request a new code and try again.'
      );
    }

    await this.db.execute(
      `UPDATE users
       SET email_verified = 1,
           email_otp_code = NULL,
           email_otp_expires_at = NULL,
           email_otp_attempts = 0
       WHERE id = ?`,
      [user.id]
    );

    return this.issueSessionForUser(user);
  }

  async resendEmailOtp(resendEmailOtpDto: ResendEmailOtpDto) {
    const email = resendEmailOtpDto.email.trim().toLowerCase();
    const [rows] = await this.db.execute<UserRow[]>(
      `SELECT id, email, role, email_verified, email_otp_last_sent_at
       FROM users
       WHERE email = ? AND deleted_at IS NULL
       LIMIT 1`,
      [email]
    );
    const user = rows[0];

    // Generic response either way — never reveal whether the account exists or is verified.
    const baseResponse = {
      ok: true,
      expiresInMinutes: EMAIL_OTP_TTL_MINUTES,
      message: 'If your email still needs verification, a new code is on its way.',
    };

    if (!user || user.role !== 'student' || this.isEmailVerified(user)) {
      return baseResponse;
    }

    const lastSentAt = user.email_otp_last_sent_at ? new Date(user.email_otp_last_sent_at) : null;
    if (lastSentAt) {
      const secondsSince = (Date.now() - lastSentAt.getTime()) / 1000;
      if (secondsSince < EMAIL_OTP_RESEND_COOLDOWN_SECONDS) {
        return { ...baseResponse, retryAfterSeconds: Math.ceil(EMAIL_OTP_RESEND_COOLDOWN_SECONDS - secondsSince) };
      }
    }

    const { emailSent, code } = await this.issueEmailOtp(user);
    const exposeDevCode = !emailSent && this.devOtpEchoAllowed();
    return {
      ...baseResponse,
      emailSent,
      ...(exposeDevCode ? { devCode: code } : {}),
    };
  }

  private async issueSessionForUser(user: UserRow) {
    if (isStaffRole(user.role) && user.status !== 'active') {
      throw new UnauthorizedException('Your admin account is not active right now');
    }

    const sessionToken = randomBytes(32).toString('hex');
    const sessionTtlDays = isStaffRole(user.role) ? ADMIN_SESSION_TTL_DAYS : SESSION_TTL_DAYS;
    await this.db.execute('UPDATE users SET session_token = ?, session_expires_at = ? WHERE id = ?', [
      hashSessionToken(sessionToken),
      createSessionExpiry(sessionTtlDays),
      user.id,
    ]);
    forgetUserSessions(user.id);

    return {
      ok: true,
      sessionToken,
      ...(await this.issueAccessToken(user, hashSessionToken(sessionToken))),
      sessionTtlDays,
      redirectPath: this.getRedirectPath(user.role, user.status),
      user: await this.serializeUser(user),
    };
  }

  private async sendEmailVerificationOtp(input: {
    to: string;
    code: string;
    settings: Awaited<ReturnType<AuthService['getPasswordResetSmtpSettings']>>;
  }) {
    const { settings, code, to } = input;
    const transporter = nodemailer.createTransport({
      host: settings.host,
      port: settings.port,
      secure: settings.security === 'ssl',
      auth: {
        user: settings.username,
        pass: settings.password,
      },
    });

    await transporter.sendMail({
      from: `"${settings.fromName.replace(/"/g, '')}" <${settings.fromEmail}>`,
      to,
      subject: `Your ${settings.fromName} verification code`,
      text: this.renderEmailOtpText(settings, code),
      html: this.renderEmailOtpHtml(settings, code),
    });

    return true;
  }

  private renderEmailOtpText(settings: Awaited<ReturnType<AuthService['getPasswordResetSmtpSettings']>>, code: string) {
    return `Verify your email

Enter this 6-digit code to finish signing in to ${settings.fromName}:

${code}

This code expires in ${EMAIL_OTP_TTL_MINUTES} minutes.

If you did not try to sign in, you can safely ignore this email.`;
  }

  private renderEmailOtpHtml(settings: Awaited<ReturnType<AuthService['getPasswordResetSmtpSettings']>>, code: string) {
    const body = `
            <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#334155;">Enter this 6-digit code to finish signing in:</p>
            <div style="text-align:center;margin:8px 0 22px;">
              <span style="display:inline-block;font-size:32px;font-weight:900;letter-spacing:.2em;white-space:nowrap;color:#0f172a;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px 14px 24px;">${this.escapeHtml(code)}</span>
            </div>
            <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">This code expires in ${EMAIL_OTP_TTL_MINUTES} minutes.</p>`;

    return this.renderBrandEmailDocument({
      settings,
      heading: 'Verify your email',
      bodyHtml: body,
      footerHtml: 'If you did not try to sign in, you can safely ignore this email.',
    });
  }

  private escapeHtml(value: string) {
    return String(value || '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[char] || char));
  }

  // Shared email shell. Pins the message to a LIGHT theme (color-scheme meta +
  // explicit solid backgrounds) so dark-mode clients (Gmail, iOS Mail) can't
  // darken the white card, and seats the light logo on its own white rounded
  // backdrop so it always reads on any background.
  private renderBrandEmailDocument(input: {
    settings: Awaited<ReturnType<AuthService['getPasswordResetSmtpSettings']>>;
    heading: string;
    bodyHtml: string;
    footerHtml: string;
  }) {
    const { settings, heading, bodyHtml, footerHtml } = input;
    const safe = (value: string) => this.escapeHtml(value);
    const logoUrl = `${String(settings.publicUrl || '').replace(/\/+$/, '')}/landing/logo.png`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<style>:root{color-scheme:light only;supported-color-schemes:light only;}</style>
</head>
<body style="margin:0;padding:0;background:#f4f7fb;">
  <div style="margin:0;padding:32px;background:#f4f7fb;font-family:Inter,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #dbe4ef;border-radius:18px;overflow:hidden;box-shadow:0 18px 46px rgba(15,23,42,.10);">
      <div style="padding:28px 28px 22px;background:#ffffff;text-align:center;">
        <img src="${safe(logoUrl)}" alt="${safe(settings.fromName)}" width="160" style="display:inline-block;max-width:160px;height:auto;border:0;outline:none;text-decoration:none;" />
      </div>
      <div style="padding:22px 28px;background:linear-gradient(135deg,#2563EB,#14B8A6);color:#ffffff;">
        <h1 style="margin:0;font-size:26px;line-height:1.15;color:#ffffff;">${safe(heading)}</h1>
      </div>
      <div style="padding:28px;background:#ffffff;color:#0f172a;">
        ${bodyHtml}
      </div>
      <div style="border-top:1px solid #e2e8f0;padding:18px 28px;font-size:12px;line-height:1.6;color:#64748b;background:#f8fafc;">${footerHtml}</div>
    </div>
  </div>
</body>
</html>`;
  }

  async updateProfile(authorization: string | undefined, updateProfileDto: UpdateProfileDto) {
    const user = await this.findUserFresh(this.extractToken(authorization));
    const fullName = updateProfileDto.fullName.trim();
    const avatarKey = updateProfileDto.avatarKey?.trim() || null;

    if (avatarKey && !ALLOWED_AVATAR_KEYS.has(avatarKey)) {
      throw new BadRequestException('Selected avatar is not available');
    }

    // Clearing needs_profile_setup here as well: naming yourself IS the answer
    // to the onboarding question, whether it was given on the welcome screen or
    // months later from Profile. Leaving it set would re-ask on the next device.
    const country = updateProfileDto.universityCountry?.trim() || '';
    const university = updateProfileDto.university?.trim() || '';
    if (country && university) {
      await this.db.execute(
        'UPDATE users SET full_name = ?, avatar_key = ?, needs_profile_setup = 0, university_country = ?, university = ? WHERE id = ?',
        [fullName, avatarKey, country, university, user.id]
      );
    } else {
      await this.db.execute(
        'UPDATE users SET full_name = ?, avatar_key = ?, needs_profile_setup = 0 WHERE id = ?',
        [fullName, avatarKey, user.id]
      );
    }
    forgetUserCache(user.id);

    return {
      ok: true,
      user: await this.serializeUser({
        ...user,
        full_name: fullName,
        avatar_key: avatarKey,
        needs_profile_setup: 0,
      }),
    };
  }

  /// Phone app profile save (2026-11-17): ONE statement. The access token is
  /// checked in memory; the UPDATE itself checks the session is still live, so
  /// no SELECT before and none after. Replies with the changed fields only.
  async updateProfileLean(authorization: string | undefined, dto: UpdateProfileDto) {
    const token = this.extractToken(authorization);
    if (!looksLikeAccessToken(token)) return this.updateProfile(authorization, dto);
    const claims = userFromAccessToken(token).__claims as AccessClaims;
    const fullName = dto.fullName.trim();
    const avatarKey = dto.avatarKey?.trim() || null;
    if (avatarKey && !ALLOWED_AVATAR_KEYS.has(avatarKey)) {
      throw new BadRequestException('Selected avatar is not available');
    }
    const country = dto.universityCountry?.trim() || '';
    const university = dto.university?.trim() || '';
    const sets = country && university
      ? 'full_name = ?, avatar_key = ?, needs_profile_setup = 0, university_country = ?, university = ?'
      : 'full_name = ?, avatar_key = ?, needs_profile_setup = 0';
    const params = country && university ? [fullName, avatarKey, country, university] : [fullName, avatarKey];
    const [result] = await this.db.execute<ResultSetHeader>(
      `UPDATE users SET ${sets}
        WHERE id = ? AND session_token = ? AND session_expires_at > NOW() AND deleted_at IS NULL`,
      [...params, claims.sub, claims.sid]);
    if (!result.affectedRows) throw new UnauthorizedException('Session is invalid or has expired');
    forgetUserCache(claims.sub);
    return { ok: true, user: { fullName, avatarKey: avatarKey || '', needsProfileSetup: false } };
  }

  /// Marks the "what should we call you?" screen as answered without changing
  /// anything — what Skip calls.
  ///
  /// Skipping has to be recorded on the ACCOUNT too. When this was only a flag
  /// in the handset's own storage, a student who skipped was asked again the
  /// first time they signed in anywhere else.
  async completeProfileSetup(authorization: string | undefined) {
    const user = await this.findUserFresh(this.extractToken(authorization));
    await this.db.execute('UPDATE users SET needs_profile_setup = 0 WHERE id = ?', [user.id]);
    forgetUserCache(user.id);
    return {
      ok: true,
      user: await this.serializeUser({ ...user, needs_profile_setup: 0 }),
    };
  }

  async changePassword(authorization: string | undefined, changePasswordDto: ChangePasswordDto) {
    const user = await this.findUserFresh(this.extractToken(authorization));

    if (changePasswordDto.newPassword !== changePasswordDto.confirmPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    const currentPassword = changePasswordDto.currentPassword;
    const passwordMatches = await bcrypt.compare(currentPassword, user.password).catch(() => false);

    if (!passwordMatches) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);
    // A changed password must end every session that was opened with the old one
    // (a stolen token included), exactly as a password reset does. That includes
    // this device, so the client signs out and asks for the new password.
    await this.db.execute(
      'UPDATE users SET password = ?, session_token = NULL, session_expires_at = NULL WHERE id = ?',
      [hashedPassword, user.id]
    );
    forgetUserSessions(user.id);

    return {
      ok: true,
      signedOut: true,
    };
  }

  async requireAdmin(authorization?: string) {
    const user = await this.findUserByToken(this.extractToken(authorization));

    if (!isStaffRole(user.role) || user.status !== 'active') {
      throw new UnauthorizedException('Admin access is required');
    }

    return this.serializeUser(user);
  }

  async requireAuthenticatedUser(authorization?: string) {
    const user = await this.findUserByToken(this.extractToken(authorization));
    return this.serializeUser(user);
  }

  async requireStudent(authorization?: string) {
    const token = this.extractToken(authorization);
    const user = await this.findUserByToken(token);

    if (user.role !== 'student' || user.status !== 'active') {
      throw new UnauthorizedException('Student access is required');
    }

    // 10.16-W: a page's burst of requests resolves the student (subscription
    // included) once per session-cache window, and the services of THIS
    // request reuse it instead of reading the session and plan again.
    const tokenHash = looksLikeAccessToken(token) ? '' : hashSessionToken(token);
    const cached = tokenHash ? getCachedResolved<any>(tokenHash) : null;
    if (cached) {
      rememberTokenScope(Number(user.id), cached.scope as any);
      rememberStudent(cached.value);
      return cached.value;
    }
    const serialized: any = await this.serializeUser(user);
    const resolved = {
      ...serialized,
      full_name: serialized.fullName,
      __accessProfile: (user as any).__accessProfile || {
        hasActiveSubscription: serialized.hasActiveSubscription,
        subscriptionStatus: serialized.subscriptionStatus,
        currentPlanName: serialized.currentPlanName,
        featureAccess: serialized.featureAccess,
      },
    };
    if (tokenHash) {
      const scope = (await this.activeSubscriptions(Number(user.id))).map((r: any) => ({
        plan_slug: r.plan_slug ?? null, access_scope: r.access_scope ?? null,
        course_ids_json: r.course_ids_json ?? null, lesson_ids_json: r.lesson_ids_json ?? null,
      }));
      rememberTokenScope(Number(user.id), scope as any);
      setCachedResolved(tokenHash, resolved, scope);
    }
    rememberStudent(resolved);
    return resolved;
  }

  private getRedirectPath(role: string, status: string) {
    if (isStaffRole(role)) {
      if (status !== 'active') {
        throw new UnauthorizedException('Your admin account is not active right now');
      }

      return '/admin/dashboard';
    }

    return status === 'active' ? '/app/dashboard' : '/app/pending';
  }

  private extractToken(authorization?: string) {
    const token = extractBearerToken(authorization);

    if (!token) {
      throw new UnauthorizedException('Authentication token is missing');
    }

    return token;
  }

  /**
   * Account / security / payments: always checked against the database, even
   * when the request carries a signed access token (its session must still
   * exist and the account still be allowed).
   */
  async findUserFresh(token: string) {
    if (!looksLikeAccessToken(token)) {
      const [rows] = await this.db.execute<UserRow[]>(
        `SELECT id, full_name, email, role, permissions, status, avatar_key, needs_profile_setup, session_token, session_expires_at /* 10.57: no password hash */
         FROM users WHERE session_token = ? AND session_expires_at > NOW() LIMIT 1`,
        [hashSessionToken(token)]);
      if (!rows[0]) throw new UnauthorizedException('Session is invalid or has expired');
      return rows[0];
    }
    const claims = userFromAccessToken(token).__claims as AccessClaims;
    const [rows] = await this.db.execute<UserRow[]>(
      `SELECT id, full_name, email, role, permissions, status, avatar_key, needs_profile_setup, session_token, session_expires_at /* 10.57: no password hash */
       FROM users WHERE id = ? AND session_token = ? AND session_expires_at > NOW() AND deleted_at IS NULL LIMIT 1`,
      [claims.sub, claims.sid]);
    if (!rows[0]) throw new UnauthorizedException('Session is invalid or has expired');
    return rows[0];
  }

  async requireFreshUser(authorization?: string) {
    return this.serializeUser(await this.findUserFresh(this.extractToken(authorization)));
  }

  async requireFreshStudent(authorization?: string) {
    const user = await this.findUserFresh(this.extractToken(authorization));
    if (user.role !== 'student' || user.status !== 'active') {
      throw new UnauthorizedException('Student access is required');
    }
    return this.serializeUser(user);
  }

  /** A signed access token for this user's current session (1 h, or until their access ends). */
  private async issueAccessToken(user: UserRow, sessionHash: string) {
    const accessProfile: any = user.role === 'student' ? await this.getStudentAccessProfile(user.id) : null;
    const until = accessProfile?.accessUntil;
    const maxSeconds = until ? Math.max(60, Math.floor((until - Date.now()) / 1000)) : undefined;
    // Subscription scopes for content screens (one read here instead of per
    // request); omitted when unusually large, then services read the database.
    const scopeRows = user.role === 'student'
      ? (await this.activeSubscriptions(Number(user.id))).map((r: any) => ({
          plan_slug: r.plan_slug ?? null, access_scope: r.access_scope ?? null,
          course_ids_json: r.course_ids_json ?? null, lesson_ids_json: r.lesson_ids_json ?? null,
        }))
      : [];
    const scope = JSON.stringify(scopeRows).length <= 4000 ? scopeRows : null;
    // The rest of this request (sign-in start payload) reuses these scopes.
    rememberTokenScope(Number(user.id), scopeRows as any);
    const signed = signAccessToken({
      sub: Number(user.id), sid: sessionHash, role: String(user.role), st: String(user.status),
      name: String(user.full_name || ''), email: String(user.email || ''), perm: (user.permissions as any) ?? null,
      av: String(user.avatar_key || ''), nps: Number(user.needs_profile_setup ?? 0) === 1 ? 1 : 0,
      // The 1 KB feature list is one of two fixed lists (any active plan =
      // every feature, else none), so the token carries just which one; it is
      // rebuilt when the token is read (token-user.ts). The token rides on
      // every request, so this saves ~1 KB per request.
      acc: accessProfile ? { ...accessProfile, featureAccess: undefined, fa: accessProfile.hasActiveSubscription ? 'all' : 'none' } : accessProfile,
      scope,
    } as any, maxSeconds);
    return { accessToken: signed.token, accessExpiresIn: signed.expiresIn };
  }

  /**
   * Renewal: the session (renewal) token for a fresh signed access token. One
   * indexed user row + the access profile. This is also the cold-open check.
   */
  async renewAccessToken(authorization?: string) {
    const token = this.extractToken(authorization);
    if (looksLikeAccessToken(token)) throw new UnauthorizedException('Renew with the session token');
    const user = await this.findUserFresh(token);
    if (isStaffRole(user.role) && user.status !== 'active') throw new UnauthorizedException('Your admin account is not active right now');
    const issued = await this.issueAccessToken(user, hashSessionToken(token));
    return { ok: true, ...issued, user: await this.serializeUser({ ...user, __accessProfile: userFromAccessToken(issued.accessToken).__accessProfile } as any) };
  }

  private async findUserByToken(sessionToken: string) {
    // Signed access token: trusted by its signature, no session SQL.
    if (looksLikeAccessToken(sessionToken)) return userFromAccessToken(sessionToken) as unknown as UserRow;
    const tokenHash = hashSessionToken(sessionToken);
    const remembered = getCachedSession<UserRow>(tokenHash);
    if (remembered) {
      return remembered;
    }
    const [rows] = await this.db.execute<UserRow[]>(
      `SELECT id, full_name, email, role, permissions, status, avatar_key, needs_profile_setup, session_token, session_expires_at /* 10.57: no password hash */
       FROM users
       WHERE session_token = ?
         AND session_expires_at > NOW()
       LIMIT 1`,
      [hashSessionToken(sessionToken)]
    );

    const user = rows[0];

    if (!user) {
      throw new UnauthorizedException('Session is invalid or has expired');
    }

    setCachedSession(tokenHash, Number(user.id), user);
    return user;
  }

  private async getPasswordResetSmtpSettings() {
    const keys = Object.values(SMTP_SETTING_KEYS);
    const placeholders = sqlPlaceholders(keys);
    const [rows] = await this.db.execute<SettingRow[]>(
      `SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN (${placeholders})`,
      keys
    );
    const values = new Map(rows.map((row) => [String(row.setting_key), String(row.setting_value || '').trim()]));
    const encryptedPassword = values.get(SMTP_SETTING_KEYS.password) || '';
    const password = encryptedPassword ? this.decryptSettingsSecret(encryptedPassword) : '';
    const publicUrl = values.get(SMTP_SETTING_KEYS.publicUrl) ||
      String(this.configService.get<string>('APP_PUBLIC_URL') || 'http://localhost/lms').trim();

    return {
      enabled: this.parseBoolean(values.get(SMTP_SETTING_KEYS.enabled), false),
      host: values.get(SMTP_SETTING_KEYS.host) || '',
      port: Number(values.get(SMTP_SETTING_KEYS.port) || 587),
      security: values.get(SMTP_SETTING_KEYS.security) === 'ssl' ? 'ssl' : 'starttls',
      username: values.get(SMTP_SETTING_KEYS.username) || '',
      password,
      fromName: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.fromName)) || 'xyndrome',
      fromEmail: values.get(SMTP_SETTING_KEYS.fromEmail) || '',
      publicUrl,
      subject: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.subject)) || 'Reset your xyndrome password',
      heading: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.heading)) || 'Reset your password',
      intro: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.intro)) || 'We received a request to reset your xyndrome password.',
      buttonLabel: values.get(SMTP_SETTING_KEYS.buttonLabel) || 'Reset password',
      footer: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.footer)) || 'If you did not request this, you can safely ignore this email.',
      configured: Boolean(values.get(SMTP_SETTING_KEYS.host) && password && values.get(SMTP_SETTING_KEYS.username) && values.get(SMTP_SETTING_KEYS.fromEmail)),
    };
  }

  private normalizeSmtpBrandText(value: string | undefined) {
    let normalized = String(value || '').trim();
    for (const [pattern, replacement] of LEGACY_SMTP_BRAND_REPLACEMENTS) {
      normalized = normalized.replace(pattern, replacement);
    }
    return normalized;
  }

  private async sendPasswordResetEmail(input: {
    to: string;
    resetUrl: string;
    settings: Awaited<ReturnType<AuthService['getPasswordResetSmtpSettings']>>;
  }) {
    const { settings, resetUrl, to } = input;
    const transporter = nodemailer.createTransport({
      host: settings.host,
      port: settings.port,
      secure: settings.security === 'ssl',
      auth: {
        user: settings.username,
        pass: settings.password,
      },
    });

    await transporter.sendMail({
      from: `"${settings.fromName.replace(/"/g, '')}" <${settings.fromEmail}>`,
      to,
      subject: settings.subject,
      text: this.renderPasswordResetText(settings, resetUrl),
      html: this.renderPasswordResetHtml(settings, resetUrl),
    });

    return true;
  }

  private renderPasswordResetText(settings: Awaited<ReturnType<AuthService['getPasswordResetSmtpSettings']>>, resetUrl: string) {
    return `${settings.heading}

${settings.intro}

Reset link:
${resetUrl}

This link expires in ${PASSWORD_RESET_TTL_MINUTES} minutes.

${settings.footer}`;
  }

  private renderPasswordResetHtml(settings: Awaited<ReturnType<AuthService['getPasswordResetSmtpSettings']>>, resetUrl: string) {
    const safe = (value: string) => this.escapeHtml(value);
    const body = `
            <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#334155;">${safe(settings.intro)}</p>
            <a href="${safe(resetUrl)}" style="display:inline-block;border-radius:10px;background:#2563EB;color:#ffffff;text-decoration:none;font-weight:800;padding:13px 18px;">${safe(settings.buttonLabel)}</a>
            <p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:#64748b;">This link expires in ${PASSWORD_RESET_TTL_MINUTES} minutes.</p>
            <p style="margin:14px 0 0;font-size:12px;line-height:1.6;color:#64748b;word-break:break-all;">${safe(resetUrl)}</p>`;

    return this.renderBrandEmailDocument({
      settings,
      heading: settings.heading,
      bodyHtml: body,
      footerHtml: safe(settings.footer),
    });
  }

  private parseBoolean(value: string | undefined, fallback: boolean) {
    const normalized = String(value || '').trim().toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(normalized)) return true;
    if (['false', '0', 'no', 'off'].includes(normalized)) return false;
    return fallback;
  }

  private decryptSettingsSecret(value: string) {
    const configured = String(this.configService.get<string>('SETTINGS_ENCRYPTION_KEY') || '').trim();
    return decryptSecret(value, configured || 'lms-dev-settings-key-change-me');
  }

  private getGoogleClientIds() {
    return String(
      this.configService.get<string>('GOOGLE_CLIENT_IDS') ||
      this.configService.get<string>('GOOGLE_CLIENT_ID') ||
      ''
    )
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  private getPrimaryGoogleClientId() {
    return this.getGoogleClientIds()[0] || '';
  }

  /**
   * The WEB OAuth client id — the only client with a secret, used for the web
   * authorization-code exchange. Prefer an explicit GOOGLE_WEB_CLIENT_ID so it
   * never depends on the ORDER of GOOGLE_CLIENT_IDS (the iOS/Android ids in that
   * list have no secret; using one of them for the exchange yields
   * `invalid_client`). Falls back to GOOGLE_CLIENT_ID, then the first id in the
   * list, for backward compatibility.
   */
  private getWebGoogleClientId() {
    const explicit = String(
      this.configService.get<string>('GOOGLE_WEB_CLIENT_ID') ||
      this.configService.get<string>('GOOGLE_CLIENT_ID') ||
      ''
    ).trim();
    return explicit || this.getPrimaryGoogleClientId();
  }

  private getGoogleClientSecret() {
    return String(this.configService.get<string>('GOOGLE_CLIENT_SECRET') || '').trim();
  }

  private resolveGoogleCodeRedirectUri(rawRedirectUri?: string) {
    const raw = String(rawRedirectUri || '').trim();
    if (!raw) {
      throw new BadRequestException('Google sign-in redirect URI is missing');
    }

    try {
      // The web LoginPage uses the GIS redirect flow (ux_mode:'redirect') with
      // redirect_uri = `${origin}/auth/login`. Google binds the auth code to
      // that exact URI and requires the same value here, so we keep origin +
      // path (dropping any query/hash). Google also enforces it against the
      // client's registered "Authorized redirect URIs", so a forged value fails.
      const url = new URL(raw);
      return `${url.origin}${url.pathname}`;
    } catch {
      throw new BadRequestException('Google sign-in redirect URI is invalid');
    }
  }

  private async exchangeGoogleAuthorizationCode(code: string, redirectUri: string) {
    const clientId = this.getWebGoogleClientId();
    const clientSecret = this.getGoogleClientSecret();

    if (!clientId) {
      throw new BadRequestException('Google sign-in is not configured yet');
    }

    if (!clientSecret) {
      throw new BadRequestException('Google sign-in server secret is not configured yet');
    }

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        // Must exactly match the redirect_uri the GIS redirect-flow code client
        // used (`${origin}/auth/login`); Google rejects a mismatch with
        // invalid_grant ("authorization code is invalid").
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokenPayload = await response.json().catch(() => ({})) as GoogleTokenResponse;

    if (!response.ok || tokenPayload.error) {
      const errorMessage = tokenPayload.error_description || tokenPayload.error || 'Google sign-in authorization code is invalid';
      this.logger.warn(`Google code exchange failed (redirect_uri=${redirectUri}): ${errorMessage}`);
      // Surface Google's short error code (e.g. invalid_grant /
      // redirect_uri_mismatch / invalid_client) so the cause is visible to the
      // client during sign-in troubleshooting; it contains no secrets.
      throw new UnauthorizedException(`Google sign-in failed: ${tokenPayload.error || 'invalid_code'}`);
    }

    if (!tokenPayload.id_token) {
      throw new UnauthorizedException('Google sign-in did not return an identity token');
    }

    return tokenPayload.id_token;
  }

  private async verifyGoogleCredential(credential: string) {
    const clientIds = this.getGoogleClientIds();
    if (clientIds.length === 0) {
      throw new BadRequestException('Google sign-in is not configured yet');
    }

    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    const profile = await response.json().catch(() => ({})) as GoogleTokenInfo;

    if (!response.ok || profile.error) {
      throw new UnauthorizedException('Google sign-in token is invalid');
    }

    if (!profile.aud || !clientIds.includes(String(profile.aud))) {
      throw new UnauthorizedException('Google sign-in token was issued for a different app');
    }

    if (!profile.sub || !profile.email) {
      throw new UnauthorizedException('Google account details are incomplete');
    }

    if (String(profile.email_verified).toLowerCase() !== 'true') {
      throw new UnauthorizedException('Google email address is not verified');
    }

    return profile;
  }

  private getGoogleDisplayName(profile: GoogleTokenInfo) {
    const name = String(profile.name || '').trim();
    if (name.length >= 2) return name.slice(0, 120);

    const composed = `${String(profile.given_name || '').trim()} ${String(profile.family_name || '').trim()}`.trim();
    if (composed.length >= 2) return composed.slice(0, 120);

    const emailName = String(profile.email || '').split('@')[0]?.replace(/[._-]+/g, ' ').trim() || 'Google Student';
    return emailName.length >= 2 ? emailName.slice(0, 120) : 'Google Student';
  }

  private async serializeUser(user: AuthUser) {
    // A signed access token carries the profile it was issued with (no SQL).
    const carried = (user as any).__accessProfile;
    const accessProfile = carried ? carried : user.role === 'student'
      ? await this.getStudentAccessProfile(user.id)
      : {
          hasActiveSubscription: true,
          subscriptionStatus: 'active',
        currentPlanName: '',
        featureAccess: {
          aiNotes: true,
          advancedInsights: true,
          practiceMode: true,
          examMode: true,
          aiQuizGenerator: true,
          resultsTracking: true,
          notesCanvasStudyMode: true,
          performanceAnalytics: true,
          weakAreaAnalysis: true,
          progressTrackingBasic: true,
          progressTrackingAdvanced: true,
          reportQuestion: true,
          pastPaperAccess: true,
          mockPaperAccess: true,
          featureKeys: [],
        },
      };

    return {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      permissions: effectivePermissions(user.role, user.permissions),
      status: user.status,
      avatarKey: user.avatar_key || '',
      // Decided by the server, not the handset: the question "have you told us
      // what to call you?" is a fact about the ACCOUNT, so answering it on one
      // phone answers it on every other one the student signs in on.
      needsProfileSetup: Number(user.needs_profile_setup ?? 0) === 1,
      hasActiveSubscription: accessProfile.hasActiveSubscription,
      subscriptionStatus: accessProfile.subscriptionStatus,
      currentPlanName: accessProfile.currentPlanName,
      featureAccess: accessProfile.featureAccess,
      // For the phone's own "plan ends soon" reminders (step 4). An Apple plan
      // renews by itself, so the app does not warn about it.
      accessUntil: accessProfile.accessUntil ? new Date(accessProfile.accessUntil).toISOString() : null,
      accessRenews: Boolean(accessProfile.accessRenews),
    };
  }

  private dateText(value: unknown) {
    if (value instanceof Date) {
      return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
    }
    return String(value || '').slice(0, 10);
  }

  /**
   * The student's active subscriptions, read ONCE per request: the access
   * profile (newest) and the plan scopes (all) both come from it. Sign-in used
   * to read the profile twice and the scopes once more (3 queries → 1).
   */
  private async activeSubscriptions(userId: number): Promise<SubscriptionAccessRow[]> {
    const ctx: any = requestContext.getStore();
    const memo: Map<number, Promise<SubscriptionAccessRow[]>> | undefined = ctx ? (ctx.activeSubs ??= new Map()) : undefined;
    const hit = memo?.get(userId);
    if (hit) return hit;
    const task = this.db.execute<SubscriptionAccessRow[]>(
      `SELECT plans.name AS plan_name, plans.slug AS plan_slug, us.status AS subscription_status, us.end_date,
         -- Apple's exact expiry is stored in UTC; MySQL works out the seconds left.
         TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), us.access_expires_at) AS access_seconds_left,
         us.access_scope, us.course_ids_json, us.lesson_ids_json
       FROM user_subscriptions us
       INNER JOIN plans ON plans.id = us.plan_id
       WHERE us.user_id = ?
         AND us.status = 'active'
         AND us.start_date <= CURDATE()
         AND us.end_date >= CURDATE()
         AND (us.access_expires_at IS NULL OR us.access_expires_at > UTC_TIMESTAMP())
       ORDER BY us.end_date DESC, us.id DESC`,
      [userId]
    ).then(([rows]) => rows);
    memo?.set(userId, task);
    return task;
  }

  private async getStudentAccessProfile(userId: number) {
    const rows = await this.activeSubscriptions(userId);

    const row = rows[0];
    if (!row) {
      return {
        hasActiveSubscription: false,
        subscriptionStatus: 'none',
        currentPlanName: '',
        featureAccess: {
          aiNotes: false,
          advancedInsights: false,
          practiceMode: false,
          examMode: false,
          aiQuizGenerator: false,
          resultsTracking: false,
          notesCanvasStudyMode: false,
          performanceAnalytics: false,
          weakAreaAnalysis: false,
          progressTrackingBasic: false,
          progressTrackingAdvanced: false,
          reportQuestion: false,
          pastPaperAccess: false,
          mockPaperAccess: false,
          featureKeys: [],
        },
      };
    }

    // The row above already proves an active subscription (the same condition
    // the separate feature-key lookup re-checked): any active subscription
    // unlocks every feature.
    const featureAccess = this.buildFeatureAccessMap(
      Array.from(new Set(DEFAULT_SUBSCRIPTION_FEATURES.map((feature) => feature.featureKey))));
    // When this access ends (end of its last day, or Apple's exact expiry), so
    // a signed access token never outlives it.
    const endOfDay = new Date(`${this.dateText(row.end_date)}T23:59:59`).getTime();
    const secondsLeft = (row as any).access_seconds_left;
    const appleEnd = secondsLeft === null || secondsLeft === undefined ? NaN : Date.now() + Number(secondsLeft) * 1000;
    const accessUntil = Math.min(Number.isFinite(endOfDay) ? endOfDay : Infinity, Number.isFinite(appleEnd) ? appleEnd : Infinity);

    return {
      accessUntil: Number.isFinite(accessUntil) ? accessUntil : null,
      accessRenews: Number.isFinite(appleEnd),
      hasActiveSubscription: true,
      subscriptionStatus: String(row.subscription_status || 'active'),
      currentPlanName: String(row.plan_name || ''),
      featureAccess,
    };
  }

  // Any active subscription unlocks every feature. We no longer gate by the
  // plan's individual feature flags — content is limited only by the
  // subscription's course/lesson scope. So an active subscriber gets the full
  // feature-key catalogue; everyone else gets none.
  private async getActiveFeatureKeysForUser(userId: number) {
    const [rows] = await this.db.execute<RowDataPacket[]>(
      `
        SELECT us.id
        FROM user_subscriptions us
        WHERE us.user_id = ?
          AND us.status = 'active'
          AND us.start_date <= CURDATE()
          AND us.end_date >= CURDATE()
          AND (us.access_expires_at IS NULL OR us.access_expires_at > UTC_TIMESTAMP())
        LIMIT 1
      `,
      [userId]
    );

    if (rows.length === 0) return [];

    return Array.from(new Set(DEFAULT_SUBSCRIPTION_FEATURES.map((feature) => feature.featureKey)));
  }

  /** Feature switches for any active plan (feature gating removed: every feature). */
  static fullFeatureAccess() {
    return AuthService.featureMap(Array.from(new Set(DEFAULT_SUBSCRIPTION_FEATURES.map((feature) => feature.featureKey))));
  }

  private buildFeatureAccessMap(featureKeys: string[]) {
    return AuthService.featureMap(featureKeys);
  }

  private static featureMap(featureKeys: string[]) {
    const has = (featureKey: string) => featureKeys.includes(featureKey);

    return {
      aiNotes: has('notes_canvas_study_mode'),
      advancedInsights: has('performance_analytics') || has('weak_area_analysis') || has('progress_tracking_advanced'),
      notesAccess: has('notes_canvas_study_mode'),
      aiTools: has('ai_quiz_generator'),
      analytics: has('performance_analytics') || has('weak_area_analysis') || has('progress_tracking_advanced'),
      lessonsAccess: has('lessons_access_full') || has('lessons_access_limited') || has('notes_canvas_study_mode'),
      practiceMode: has('practice_mode'),
      examMode: has('exam_mode'),
      aiQuizGenerator: has('ai_quiz_generator'),
      resultsTracking: has('results_tracking'),
      notesCanvasStudyMode: has('notes_canvas_study_mode'),
      performanceAnalytics: has('performance_analytics'),
      weakAreaAnalysis: has('weak_area_analysis'),
      progressTrackingBasic: has('progress_tracking_basic'),
      progressTrackingAdvanced: has('progress_tracking_advanced'),
      reportQuestion: has('report_question'),
      pastPaperAccess: has('past_paper_access'),
      mockPaperAccess: has('mock_paper_access'),
      featureKeys,
    };
  }

  private async assignDefaultEntryPlan(userId: number) {
    const [planRows] = await this.db.execute<RowDataPacket[]>(
      `SELECT id
       FROM plans
       WHERE slug = 'free'
       ORDER BY id ASC
       LIMIT 1`
    );
    const entryPlan = planRows[0];
    if (!entryPlan) {
      return;
    }

    const startDate = new Date();
    const toDateOnly = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    await this.db.execute(
      `
        INSERT INTO user_subscriptions (
          user_id, plan_id, assigned_by, notes, status, payment_status, start_date, end_date,
          access_scope, course_ids_json, lesson_ids_json
        ) VALUES (?, ?, NULL, 'Auto-assigned Free plan on signup', 'active', 'free_plan', ?, ?,
          'lessons', '[]', '[]')
      `,
      [userId, Number(entryPlan.id), toDateOnly(startDate), '9999-12-31']
    );
    await countNewSubscription(this.db, { plan_id: entryPlan.id, payment_status: 'free_plan', status: 'active' }); // 10.57
  }
}

import { cachedAdminRead } from '../../common/utils/admin-read-cache';
import { BadGatewayException, BadRequestException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, RowDataPacket } from 'mysql2/promise';
import * as nodemailer from 'nodemailer';
import { randomUUID, timingSafeEqual } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { DATABASE_CONNECTION } from '../../database/database.tokens';
import {
  AI_PROVIDER_LABELS,
  AI_PROVIDER_MODE_OPTIONS,
  AiProviderKey,
  decryptSecret,
  encryptSecret,
  getDefaultBaseUrlForProvider,
  getDefaultModelForProvider,
  isAiProviderKey,
  maskSecret,
  normalizeAiProviderBaseUrl,
} from '../../common/utils/ai-provider.utils';

type SettingRow = RowDataPacket & {
  setting_key: string;
  setting_value: string | null;
  updated_at: string;
};

type AiProviderRow = RowDataPacket & {
  id: number;
  provider_key: string;
  provider_label: string;
  api_key_encrypted: string | null;
  api_code_encrypted: string | null;
  base_url: string | null;
  model: string | null;
  status: 'active' | 'inactive';
  is_active: number;
  created_at: string;
  updated_at: string;
};

const WHATSAPP_NUMBER_SETTING_KEY = 'contact_whatsapp_number';
const NEW_CONTENT_NOTIFICATIONS_SETTING_KEY = 'new_content_notifications_enabled';
const POPUP_ALERT_PUBLIC_MANIFEST_FILE = 'popup-alert.json';
const AVAILABILITY_MODE_SETTING_KEY = 'site_availability_mode';
const AVAILABILITY_UNLOCK_CODE_SETTING_KEY = 'site_availability_unlock_code';
const AVAILABILITY_MODES = ['live', 'maintenance', 'coming-soon'] as const;
const PAYMENT_SETTING_KEYS = {
  enabled: 'payment_payhere_enabled',
  sandboxMode: 'payment_payhere_sandbox_mode',
  merchantId: 'payment_payhere_merchant_id',
  merchantSecret: 'payment_payhere_merchant_secret',
  currency: 'payment_payhere_currency',
  returnUrl: 'payment_payhere_return_url',
  cancelUrl: 'payment_payhere_cancel_url',
  notifyUrl: 'payment_payhere_notify_url',
  checkoutTitle: 'payment_payhere_checkout_title',
  buttonLabel: 'payment_payhere_button_label',
  supportText: 'payment_payhere_support_text',
  bankTransferDetails: 'payment_bank_transfer_details',
  autoActivatePaidSubscriptions: 'payment_payhere_auto_activate_paid_subscriptions',
  // Mobile App SDK (native PayHere Flutter SDK): per-app merchant secret from
  // PayHere whitelisting, and the app checkout mode ('native' | 'web').
  appMerchantSecret: 'payment_payhere_app_merchant_secret',
  appCheckoutMode: 'payment_payhere_app_checkout_mode',
} as const;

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

const POPUP_ALERT_SETTING_KEYS = {
  enabled: 'popup_alert_enabled',
  placement: 'popup_alert_placement',
  title: 'popup_alert_title',
  body: 'popup_alert_body',
  buttonLabel: 'popup_alert_button_label',
  buttonUrl: 'popup_alert_button_url',
  imageUrl: 'popup_alert_image_url',
  imageAlt: 'popup_alert_image_alt',
  imageFileName: 'popup_alert_image_file_name',
  imageWidth: 'popup_alert_image_width',
  imageHeight: 'popup_alert_image_height',
  imageBytes: 'popup_alert_image_bytes',
  version: 'popup_alert_version',
} as const;

const POPUP_ALERT_MAX_IMAGE_BYTES = 2_000_000;
const POPUP_ALERT_ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const APNS_SETTING_KEYS = {
  keyId: 'apns_key_id',
  teamId: 'apns_team_id',
  bundleId: 'apns_bundle_id',
  useSandbox: 'apns_use_sandbox',
  privateKeyPath: 'apns_private_key_path',
  privateKey: 'apns_private_key',
} as const;

const FCM_SETTING_KEYS = {
  projectId: 'fcm_project_id',
  serverKey: 'fcm_server_key',
  serviceAccountPath: 'fcm_service_account_path',
  serviceAccountJson: 'fcm_service_account_json',
} as const;

export type PayHerePaymentSettings = {
  enabled: boolean;
  sandboxMode: boolean;
  merchantId: string;
  merchantSecret: string;
  currency: 'LKR';
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
  checkoutTitle: string;
  buttonLabel: string;
  supportText: string;
  bankTransferDetails: string;
  autoActivatePaidSubscriptions: boolean;
  appMerchantSecret: string;
  appCheckoutMode: 'native' | 'web';
};

export type SmtpSettings = {
  enabled: boolean;
  host: string;
  port: number;
  security: 'starttls' | 'ssl';
  username: string;
  password: string;
  fromName: string;
  fromEmail: string;
  publicUrl: string;
  subject: string;
  heading: string;
  intro: string;
  buttonLabel: string;
  footer: string;
};

export type PopupAlertSettings = {
  enabled: boolean;
  placement: 'landing' | 'login' | 'app' | 'all';
  title: string;
  body: string;
  buttonLabel: string;
  buttonUrl: string;
  imageUrl: string;
  imageAlt: string;
  imageFileName: string;
  imageWidth: number;
  imageHeight: number;
  imageBytes: number;
  version: string;
};

export type ApnsSettings = {
  keyId: string;
  teamId: string;
  bundleId: string;
  useSandbox: boolean;
  privateKeyPath: string;
  privateKey: string;
};

export type FcmSettings = {
  projectId: string;
  serverKey: string;
  serviceAccountPath: string;
  serviceAccountJson: string;
};

export type AvailabilityMode = typeof AVAILABILITY_MODES[number];
type SerializedAvailabilitySettings = {
  mode: AvailabilityMode;
  isLive: boolean;
  isMaintenance: boolean;
  isComingSoon: boolean;
  scope: 'all' | 'website' | 'none';
};
type PublicSettingsResponse = {
  ok: true;
  whatsappUrl: string;
  popupAlert: Record<string, unknown>;
  availability: SerializedAvailabilitySettings;
  auth: {
    googleClientId: string;
    googleConfigured: boolean;
  };
};

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name);
  private publicSettingsCache: { expiresAt: number; value: PublicSettingsResponse } | null = null;
  private publicAvailabilityCache: { expiresAt: number; value: SerializedAvailabilitySettings } | null = null;

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Pool,
    private readonly configService: ConfigService
  ) {}

  private clearPublicSettingsCache() {
    this.publicSettingsCache = null;
    this.publicAvailabilityCache = null;
  }

  async getGeneralSettings() {
    const whatsappNumber = await this.getSettingValue(WHATSAPP_NUMBER_SETTING_KEY);

    return {
      ok: true,
      newContentNotifications: await this.isNewContentNotificationsEnabled(),
      whatsappNumber,
      whatsappUrl: this.toWhatsAppUrl(whatsappNumber),
      note: 'These lightweight system preferences are saved inside the LMS database and can be updated without changing environment files.',
    };
  }

  async getAvailabilitySettings() {
    const [mode, unlockCode] = await Promise.all([
      this.getAvailabilityMode(),
      this.getAvailabilityUnlockCode(),
    ]);

    return {
      ok: true,
      ...this.serializeAvailabilitySettings(mode),
      unlockCode,
      unlockCodeLength: unlockCode.length,
      previewPaths: {
        maintenance: '/launch-preview/maintenance',
        comingSoon: '/launch-preview/coming-soon',
      },
      note: 'Maintenance mode pauses the public website, student app, and native shells. Coming Soon only covers the public website. Admins enter the secret code on the launch screen, then sign in with their admin account.',
    };
  }

  async getPublicSettings() {
    const now = Date.now();
    if (this.publicSettingsCache && this.publicSettingsCache.expiresAt > now) {
      return this.publicSettingsCache.value;
    }

    const value = await this.buildPublicSettings();
    this.publicSettingsCache = { expiresAt: now + 15_000, value };
    return value;
  }

  async getPublicAvailabilitySettings() {
    const now = Date.now();
    if (this.publicAvailabilityCache && this.publicAvailabilityCache.expiresAt > now) {
      return {
        ok: true,
        availability: this.publicAvailabilityCache.value,
      };
    }

    const availability = this.serializeAvailabilitySettings(await this.getAvailabilityMode());
    // 10.25: kept 60 s (was 5 s): every site open asks for it, and it only
    // changes when an admin saves it (that save clears this copy at once).
    this.publicAvailabilityCache = { expiresAt: now + 60_000, value: availability };

    return {
      ok: true,
      availability,
    };
  }

  private async buildPublicSettings(): Promise<PublicSettingsResponse> {
    const values = await this.getSettingMap([
      WHATSAPP_NUMBER_SETTING_KEY,
      AVAILABILITY_MODE_SETTING_KEY,
      ...Object.values(POPUP_ALERT_SETTING_KEYS),
    ]);
    const whatsappNumber = values.get(WHATSAPP_NUMBER_SETTING_KEY) || '';
    const popupAlert = this.getRawPopupAlertSettingsFromValues(values);
    return {
      ok: true,
      whatsappUrl: this.toWhatsAppUrl(whatsappNumber),
      popupAlert: this.serializePublicPopupAlertSettings(popupAlert),
      availability: this.serializeAvailabilitySettings(
        this.normalizeAvailabilityMode(values.get(AVAILABILITY_MODE_SETTING_KEY), 'live')
      ),
      auth: this.getPublicAuthSettings(),
    };
  }

  private getPublicAuthSettings() {
    const googleClientId = this.getPublicGoogleClientId();
    return {
      googleClientId,
      googleConfigured: Boolean(googleClientId),
    };
  }

  private getPublicGoogleClientId() {
    // Prefer the explicit WEB client id so the browser/app GIS client uses the
    // SAME client the backend exchanges with (otherwise the code is issued for
    // one client and redeemed with another -> invalid_client). Then
    // GOOGLE_CLIENT_ID, then the first entry of GOOGLE_CLIENT_IDS.
    const explicit = String(
      this.configService.get<string>('GOOGLE_WEB_CLIENT_ID') ||
      this.configService.get<string>('GOOGLE_CLIENT_ID') ||
      ''
    ).trim();
    if (explicit) return explicit;

    return String(this.configService.get<string>('GOOGLE_CLIENT_IDS') || '')
      .split(',')
      .map((clientId) => clientId.trim())
      .find(Boolean) || '';
  }

  /// On unless an admin has switched it off. Read on every publish, so flipping it
  /// in the admin panel takes effect immediately — no app build or redeploy.
  // Read on every publish (new lesson, quiz, flashcards), so it is kept in
  // memory: the admin toggle below clears it, so a change still applies at once.
  // The 10-minute expiry only matters for edits made outside the app.
  private newContentNotificationsCache: { value: boolean; expiresAt: number } | null = null;

  async isNewContentNotificationsEnabled() {
    const cached = this.newContentNotificationsCache;
    if (cached && cached.expiresAt > Date.now()) return cached.value;
    const raw = (await this.getSettingValue(NEW_CONTENT_NOTIFICATIONS_SETTING_KEY)).toLowerCase();
    const value = !['0', 'false', 'off', 'no'].includes(raw);
    this.newContentNotificationsCache = { value, expiresAt: Date.now() + 10 * 60 * 1000 };
    return value;
  }

  async updateGeneralSettings(input: { whatsappNumber?: string; newContentNotifications?: boolean }) {
    if (input.whatsappNumber !== undefined) {
      await this.saveSettingValue(WHATSAPP_NUMBER_SETTING_KEY, this.normalizeWhatsAppNumber(input.whatsappNumber));
    }
    if (input.newContentNotifications !== undefined) {
      await this.saveSettingValue(NEW_CONTENT_NOTIFICATIONS_SETTING_KEY, input.newContentNotifications ? '1' : '0');
      this.newContentNotificationsCache = null;
    }
    this.clearPublicSettingsCache();

    return this.getGeneralSettings();
  }

  async updateAvailabilitySettings(input: { mode?: AvailabilityMode; unlockCode?: string }) {
    if (input.mode !== undefined) {
      await this.saveSettingValue(AVAILABILITY_MODE_SETTING_KEY, this.normalizeAvailabilityMode(input.mode));
      this.clearPublicSettingsCache();
    }

    if (input.unlockCode !== undefined) {
      await this.saveSettingValue(
        AVAILABILITY_UNLOCK_CODE_SETTING_KEY,
        this.normalizeAvailabilityUnlockCode(input.unlockCode)
      );
    }

    return this.getAvailabilitySettings();
  }

  async verifyAvailabilityUnlock(input: { code?: string }) {
    const submittedCode = this.normalizeAvailabilityUnlockAttempt(input.code);
    const unlockCode = await this.getAvailabilityUnlockCode();

    const submittedTail = unlockCode ? submittedCode.slice(-unlockCode.length) : '';
    const matches = Boolean(unlockCode) &&
      submittedTail.length === unlockCode.length &&
      timingSafeEqual(Buffer.from(submittedTail), Buffer.from(unlockCode));

    return {
      ok: matches,
      adminLoginPath: '/auth/login?admin=1&from=%2Fadmin%2Fsettings',
    };
  }

  async getPaymentSettings() {
    const settings = await this.getRawPaymentSettings();

    return {
      ok: true,
      provider: 'payhere',
      actionUrl: this.getPayHereCheckoutUrl(settings.sandboxMode),
      ...this.serializePaymentSettings(settings, true),
      note: 'PayHere is configured for hosted checkout. Merchant secrets stay encrypted in the LMS database and are only used on the server to generate and verify hashes.',
    };
  }

  async getSmtpSettings() {
    const settings = await this.getRawSmtpSettings();

    return {
      ok: true,
      ...this.serializeSmtpSettings(settings),
      note: 'SMTP credentials are stored encrypted in the LMS database. Password reset emails are sent only when SMTP is enabled and configured.',
    };
  }

  async getPopupAlertSettings() {
    const settings = await this.getRawPopupAlertSettings();

    return {
      ok: true,
      ...this.serializePopupAlertSettings(settings),
      recommendedImage: {
        width: 1200,
        height: 675,
        maxBytes: POPUP_ALERT_MAX_IMAGE_BYTES,
        formats: ['JPG', 'PNG', 'WEBP'],
      },
      note: 'Popup alerts can be shown on the landing page, login page, inside the app, or everywhere. Images are stored as public marketing assets.',
    };
  }

  async getApnsSettings() {
    const settings = await this.getRawApnsSettings();

    return {
      ok: true,
      ...this.serializeApnsSettings(settings),
      note: 'APNs credentials are stored encrypted in the LMS database. Use sandbox for simulator/debug builds and production for TestFlight/App Store builds.',
    };
  }

  async getFcmSettings() {
    const settings = await this.getRawFcmSettings();

    return {
      ok: true,
      ...this.serializeFcmSettings(settings),
      note: 'FCM credentials are stored encrypted in the LMS database. Use a Firebase service account JSON for current FCM HTTP v1 delivery.',
    };
  }

  async getStudentPaymentSettings() {
    const settings = await this.getRawPaymentSettings();
    return this.serializePaymentSettings(settings, false);
  }

  /** The student view of payment settings from settings already read (no second read). */
  studentPaymentSettingsFrom(raw: Awaited<ReturnType<SettingsService['getRawPaymentSettings']>>) {
    return this.serializePaymentSettings(raw, false);
  }

  async getPayHereCheckoutSettings() {
    return this.getRawPaymentSettings();
  }

  async updatePaymentSettings(input: Partial<PayHerePaymentSettings>) {
    const current = await this.getRawPaymentSettings();
    const next: PayHerePaymentSettings = {
      enabled: input.enabled ?? current.enabled,
      sandboxMode: input.sandboxMode ?? current.sandboxMode,
      merchantId: input.merchantId !== undefined ? this.normalizeOptionalValue(input.merchantId) : current.merchantId,
      merchantSecret:
        input.merchantSecret !== undefined
          ? this.normalizeSecretInput(input.merchantSecret) || current.merchantSecret
          : current.merchantSecret,
      currency: 'LKR',
      returnUrl: input.returnUrl !== undefined ? this.normalizeOptionalValue(input.returnUrl) : current.returnUrl,
      cancelUrl: input.cancelUrl !== undefined ? this.normalizeOptionalValue(input.cancelUrl) : current.cancelUrl,
      notifyUrl: input.notifyUrl !== undefined ? this.normalizeOptionalValue(input.notifyUrl) : current.notifyUrl,
      checkoutTitle:
        input.checkoutTitle !== undefined
          ? this.normalizeOptionalValue(input.checkoutTitle) || 'xyndrome subscription'
          : current.checkoutTitle,
      buttonLabel:
        input.buttonLabel !== undefined
          ? this.normalizeOptionalValue(input.buttonLabel) || 'Pay with PayHere'
          : current.buttonLabel,
      supportText:
        input.supportText !== undefined
          ? this.normalizeOptionalValue(input.supportText)
          : current.supportText,
      bankTransferDetails:
        input.bankTransferDetails !== undefined
          ? this.normalizeOptionalValue(input.bankTransferDetails)
          : current.bankTransferDetails,
      autoActivatePaidSubscriptions: input.autoActivatePaidSubscriptions ?? current.autoActivatePaidSubscriptions,
      appMerchantSecret:
        input.appMerchantSecret !== undefined
          ? this.normalizeSecretInput(input.appMerchantSecret) || current.appMerchantSecret
          : current.appMerchantSecret,
      appCheckoutMode:
        input.appCheckoutMode !== undefined
          ? (input.appCheckoutMode === 'web' ? 'web' : 'native')
          : current.appCheckoutMode,
    };

    await Promise.all([
      this.saveSettingValue(PAYMENT_SETTING_KEYS.enabled, next.enabled ? 'true' : 'false'),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.sandboxMode, next.sandboxMode ? 'true' : 'false'),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.merchantId, next.merchantId),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.merchantSecret, this.encryptSecret(next.merchantSecret)),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.currency, next.currency),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.returnUrl, next.returnUrl),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.cancelUrl, next.cancelUrl),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.notifyUrl, next.notifyUrl),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.checkoutTitle, next.checkoutTitle),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.buttonLabel, next.buttonLabel),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.supportText, next.supportText),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.bankTransferDetails, next.bankTransferDetails),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.autoActivatePaidSubscriptions, next.autoActivatePaidSubscriptions ? 'true' : 'false'),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.appMerchantSecret, this.encryptSecret(next.appMerchantSecret)),
      this.saveSettingValue(PAYMENT_SETTING_KEYS.appCheckoutMode, next.appCheckoutMode),
    ]);

    return this.getPaymentSettings();
  }

  async updateSmtpSettings(input: Partial<SmtpSettings>) {
    const current = await this.getRawSmtpSettings();
    const next: SmtpSettings = {
      enabled: input.enabled ?? current.enabled,
      host: input.host !== undefined ? this.normalizeOptionalValue(input.host) : current.host,
      port: Number(input.port || current.port || 587),
      security: input.security === 'ssl' ? 'ssl' : input.security === 'starttls' ? 'starttls' : current.security,
      username: input.username !== undefined ? this.normalizeOptionalValue(input.username) : current.username,
      password:
        input.password !== undefined
          ? this.normalizeSecretInput(input.password) || current.password
          : current.password,
      fromName: input.fromName !== undefined ? this.normalizeSmtpBrandText(this.normalizeOptionalValue(input.fromName)) || 'xyndrome' : current.fromName,
      fromEmail: input.fromEmail !== undefined ? this.normalizeOptionalValue(input.fromEmail) : current.fromEmail,
      publicUrl: input.publicUrl !== undefined ? this.normalizeOptionalValue(input.publicUrl) : current.publicUrl,
      subject:
        input.subject !== undefined
          ? this.normalizeSmtpBrandText(this.normalizeOptionalValue(input.subject)) || 'Reset your xyndrome password'
          : current.subject,
      heading:
        input.heading !== undefined
          ? this.normalizeSmtpBrandText(this.normalizeOptionalValue(input.heading)) || 'Reset your password'
          : current.heading,
      intro:
        input.intro !== undefined
          ? this.normalizeSmtpBrandText(this.normalizeOptionalValue(input.intro)) || 'We received a request to reset your xyndrome password.'
          : current.intro,
      buttonLabel:
        input.buttonLabel !== undefined
          ? this.normalizeOptionalValue(input.buttonLabel) || 'Reset password'
          : current.buttonLabel,
      footer:
        input.footer !== undefined
          ? this.normalizeSmtpBrandText(this.normalizeOptionalValue(input.footer)) || 'If you did not request this, you can safely ignore this email.'
          : current.footer,
    };

    await Promise.all([
      this.saveSettingValue(SMTP_SETTING_KEYS.enabled, next.enabled ? 'true' : 'false'),
      this.saveSettingValue(SMTP_SETTING_KEYS.host, next.host),
      this.saveSettingValue(SMTP_SETTING_KEYS.port, String(next.port || 587)),
      this.saveSettingValue(SMTP_SETTING_KEYS.security, next.security),
      this.saveSettingValue(SMTP_SETTING_KEYS.username, next.username),
      this.saveSettingValue(SMTP_SETTING_KEYS.password, this.encryptSecret(next.password)),
      this.saveSettingValue(SMTP_SETTING_KEYS.fromName, next.fromName),
      this.saveSettingValue(SMTP_SETTING_KEYS.fromEmail, next.fromEmail),
      this.saveSettingValue(SMTP_SETTING_KEYS.publicUrl, next.publicUrl),
      this.saveSettingValue(SMTP_SETTING_KEYS.subject, next.subject),
      this.saveSettingValue(SMTP_SETTING_KEYS.heading, next.heading),
      this.saveSettingValue(SMTP_SETTING_KEYS.intro, next.intro),
      this.saveSettingValue(SMTP_SETTING_KEYS.buttonLabel, next.buttonLabel),
      this.saveSettingValue(SMTP_SETTING_KEYS.footer, next.footer),
    ]);

    return this.getSmtpSettings();
  }

  async sendSmtpTestEmail(toEmail: string) {
    const settings = await this.getRawSmtpSettings();
    if (!settings.enabled) {
      throw new BadRequestException('Enable SMTP before sending a test email.');
    }

    if (!settings.password && (await this.getSettingMap([SMTP_SETTING_KEYS.password])).get(SMTP_SETTING_KEYS.password)) {
      // A password is saved but this server can't decrypt it (its
      // SETTINGS_ENCRYPTION_KEY changed since it was saved).
      throw new BadRequestException('The saved SMTP password can\'t be read on this server. Type the password again and click Save, then send the test.');
    }

    if (!settings.host || !settings.port || !settings.username || !settings.password || !settings.fromEmail) {
      throw new BadRequestException('Save SMTP host, port, username, password, and sender email before sending a test email.');
    }

    const sentAt = new Date();
    const transporter = nodemailer.createTransport({
      host: settings.host,
      port: settings.port,
      secure: settings.security === 'ssl',
      auth: {
        user: settings.username,
        pass: settings.password,
      },
    });

    const subject = 'xyndrome SMTP test email';
    const text = [
      'SMTP test email',
      '',
      'Your xyndrome SMTP settings can send email successfully.',
      `Sent at: ${sentAt.toISOString()}`,
      `From: ${settings.fromName} <${settings.fromEmail}>`,
    ].join('\n');

    try {
      await transporter.sendMail({
        from: `"${settings.fromName.replace(/"/g, '')}" <${settings.fromEmail}>`,
        to: String(toEmail || '').trim().toLowerCase(),
        subject,
        text,
        html: this.renderSmtpTestHtml(settings, sentAt),
      });
    } catch (error) {
      const reason = this.describeSmtpError(error, settings);
      this.logger.warn(`SMTP test email failed: ${reason}`);
      // 400, not 502: Cloudflare and the host's proxy replace 5xx bodies with
      // their own page, so the reason would never reach the admin screen.
      throw new BadRequestException(`SMTP test email failed: ${reason}`);
    }

    return {
      ok: true,
      message: `Test email sent to ${String(toEmail || '').trim().toLowerCase()}.`,
      sentAt: sentAt.toISOString(),
    };
  }

  /** Plain-English reason for an SMTP failure, with the error code and the
   * mail server's own reply. Never includes the password. */
  private describeSmtpError(error: unknown, settings: Pick<SmtpSettings, 'host' | 'port' | 'security'>) {
    const e = (error || {}) as { code?: string; responseCode?: number; response?: string; message?: string };
    const code = String(e.code || '').toUpperCase();
    const responseCode = Number(e.responseCode || 0);
    let reply = String(e.response || e.message || '').replace(/\s+/g, ' ').trim();
    // Raw OpenSSL lines are long and unreadable; keep only the reason.
    const ssl = reply.match(/SSL routines:[^:]*:([^:]+)/i);
    if (ssl) reply = `TLS handshake failed (${ssl[1].trim()})`;
    reply = reply.slice(0, 160);
    const where = `${settings.host}:${settings.port}`;
    const tag = [code, responseCode || ''].filter(Boolean).join(' ');
    let text: string;
    if (code === 'EAUTH' || responseCode === 535 || responseCode === 534) {
      text = 'the mail server rejected the username or password. Check the mailbox password, type it again and click Save.';
    } else if (/wrong version number|ssl3_get_record|tls/i.test(reply) || code === 'ETLS') {
      text = `the security setting does not match port ${settings.port}. Use SSL with port 465, or STARTTLS with port 587.`;
    } else if (['ETIMEDOUT', 'ECONNECTION', 'ECONNREFUSED', 'ESOCKET', 'ENOTFOUND', 'EDNS', 'ECONNRESET'].includes(code)) {
      text = `could not connect to ${where}. Check the host and port, or ask your host to allow outgoing mail from the app.`;
    } else if (code === 'EENVELOPE' || [550, 553, 554].includes(responseCode)) {
      text = 'the mail server refused the sender or recipient. The sender email usually has to be the same mailbox as the username.';
    } else {
      text = 'the mail server returned an error.';
    }
    return `${text}${tag ? ` (${tag})` : ''}${reply ? ` Server said: ${reply}` : ''}`;
  }

  async updatePopupAlertSettings(input: Partial<PopupAlertSettings> & { imageDataUrl?: string }) {
    const current = await this.getRawPopupAlertSettings();
    const uploadedImage = input.imageDataUrl
      ? await this.savePopupAlertImage(input.imageDataUrl)
      : null;
    const explicitImageUrl = input.imageUrl !== undefined ? this.normalizeOptionalValue(input.imageUrl) : current.imageUrl;
    const imageUrl = uploadedImage?.imageUrl || explicitImageUrl;
    const imageFileName = uploadedImage?.imageFileName ||
      (input.imageUrl !== undefined && !explicitImageUrl ? '' : current.imageFileName);
    const next: PopupAlertSettings = {
      enabled: input.enabled ?? current.enabled,
      placement: this.normalizePopupPlacement(input.placement || current.placement),
      title: input.title !== undefined ? this.normalizeOptionalValue(input.title).slice(0, 120) : current.title,
      body: input.body !== undefined ? this.normalizeOptionalValue(input.body).slice(0, 900) : current.body,
      buttonLabel: '',
      buttonUrl: '',
      imageUrl,
      imageAlt: input.imageAlt !== undefined ? this.normalizeOptionalValue(input.imageAlt).slice(0, 160) : current.imageAlt,
      imageFileName,
      imageWidth: uploadedImage?.imageWidth ?? Number(input.imageWidth ?? current.imageWidth ?? 0),
      imageHeight: uploadedImage?.imageHeight ?? Number(input.imageHeight ?? current.imageHeight ?? 0),
      imageBytes: uploadedImage?.imageBytes ?? Number(input.imageBytes ?? current.imageBytes ?? 0),
      version: String(Date.now()),
    };

    if (next.enabled && !next.imageUrl) {
      throw new BadRequestException('Add a popup image before enabling the alert');
    }

    await Promise.all([
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.enabled, next.enabled ? 'true' : 'false'),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.placement, next.placement),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.title, next.title),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.body, next.body),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.buttonLabel, next.buttonLabel),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.buttonUrl, next.buttonUrl),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.imageUrl, next.imageUrl),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.imageAlt, next.imageAlt),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.imageFileName, next.imageFileName),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.imageWidth, String(next.imageWidth || 0)),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.imageHeight, String(next.imageHeight || 0)),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.imageBytes, String(next.imageBytes || 0)),
      this.saveSettingValue(POPUP_ALERT_SETTING_KEYS.version, next.version),
    ]);
    await this.writePopupAlertManifest(next);
    this.clearPublicSettingsCache();

    return this.getPopupAlertSettings();
  }

  async updateApnsSettings(input: Partial<ApnsSettings>) {
    const current = await this.getRawApnsSettings();
    const next: ApnsSettings = {
      keyId: input.keyId !== undefined ? this.normalizeOptionalValue(input.keyId) : current.keyId,
      teamId: input.teamId !== undefined ? this.normalizeOptionalValue(input.teamId) : current.teamId,
      bundleId: input.bundleId !== undefined ? this.normalizeOptionalValue(input.bundleId) || 'com.erpm.medical.lms' : current.bundleId,
      useSandbox: input.useSandbox ?? current.useSandbox,
      privateKeyPath: input.privateKeyPath !== undefined ? this.normalizeOptionalValue(input.privateKeyPath) : current.privateKeyPath,
      privateKey:
        input.privateKey !== undefined
          ? this.normalizeSecretInput(input.privateKey) || current.privateKey
          : current.privateKey,
    };

    await Promise.all([
      this.saveSettingValue(APNS_SETTING_KEYS.keyId, next.keyId),
      this.saveSettingValue(APNS_SETTING_KEYS.teamId, next.teamId),
      this.saveSettingValue(APNS_SETTING_KEYS.bundleId, next.bundleId),
      this.saveSettingValue(APNS_SETTING_KEYS.useSandbox, next.useSandbox ? 'true' : 'false'),
      this.saveSettingValue(APNS_SETTING_KEYS.privateKeyPath, next.privateKeyPath),
      this.saveSettingValue(APNS_SETTING_KEYS.privateKey, this.encryptSecret(next.privateKey)),
    ]);

    return this.getApnsSettings();
  }

  async updateFcmSettings(input: Partial<FcmSettings>) {
    const current = await this.getRawFcmSettings();
    const next: FcmSettings = {
      projectId: input.projectId !== undefined ? this.normalizeOptionalValue(input.projectId) : current.projectId,
      serverKey:
        input.serverKey !== undefined
          ? this.normalizeSecretInput(input.serverKey) || current.serverKey
          : current.serverKey,
      serviceAccountPath: input.serviceAccountPath !== undefined ? this.normalizeOptionalValue(input.serviceAccountPath) : current.serviceAccountPath,
      serviceAccountJson:
        input.serviceAccountJson !== undefined
          ? this.normalizeSecretInput(input.serviceAccountJson) || current.serviceAccountJson
          : current.serviceAccountJson,
    };

    await Promise.all([
      this.saveSettingValue(FCM_SETTING_KEYS.projectId, next.projectId),
      this.saveSettingValue(FCM_SETTING_KEYS.serverKey, this.encryptSecret(next.serverKey)),
      this.saveSettingValue(FCM_SETTING_KEYS.serviceAccountPath, next.serviceAccountPath),
      this.saveSettingValue(FCM_SETTING_KEYS.serviceAccountJson, this.encryptSecret(next.serviceAccountJson)),
    ]);

    return this.getFcmSettings();
  }

  async getAiProviderSettings() {
    const providers = await this.listAiProviders();
    const activeProvider = providers.find((provider) => provider.isActive) || null;
    const lessonProviderConfigured = providers.some((provider) => provider.status === 'active' && provider.hasApiKey) ||
      Boolean(String(this.configService.get<string>('OPENROUTER_API_KEY') || '').trim());
    const encryptionKeyConfigured = Boolean(String(this.configService.get<string>('SETTINGS_ENCRYPTION_KEY') || '').trim());

    return {
      ok: true,
      providers,
      activeProviderId: activeProvider?.id || null,
      activeProvider,
      lessonProviderConfigured,
      availableProviders: Object.entries(AI_PROVIDER_LABELS).map(([providerKey, label]) => ({
        providerKey,
        label,
        defaultModel: getDefaultModelForProvider(providerKey as AiProviderKey),
        modeOptions: AI_PROVIDER_MODE_OPTIONS[providerKey as AiProviderKey] || [],
      })),
      note: 'Only the active provider powers AI-generated pages. Secrets are stored encrypted in the LMS database and returned to the dashboard in masked form only.',
      encryptionStatus: encryptionKeyConfigured
        ? 'Configured from SETTINGS_ENCRYPTION_KEY.'
        : 'Using the development fallback secret. Set SETTINGS_ENCRYPTION_KEY before production deployment.',
    };
  }

  async createAiProvider(input: {
    providerKey: string;
    providerLabel?: string;
    apiKey?: string;
    runCode?: string;
    apiCode?: string;
    baseUrl?: string;
    model?: string;
    status?: string;
    isActive?: boolean;
  }) {
    const providerKey = this.normalizeProviderKey(input.providerKey);
    const providerLabel = this.normalizeOptionalValue(input.providerLabel) || AI_PROVIDER_LABELS[providerKey];
    const apiKey = this.normalizeSecretInput(input.apiKey);
    const apiCode = this.normalizeSecretInput(input.runCode ?? input.apiCode);
    const baseUrl = normalizeAiProviderBaseUrl(providerKey, input.baseUrl);
    const model = this.normalizeOptionalValue(input.model) || getDefaultModelForProvider(providerKey);
    const status = input.status === 'inactive' ? 'inactive' : 'active';
    const isActive = Boolean(input.isActive);

    if (!providerLabel) {
      throw new BadRequestException('Provider label is required');
    }

    await this.db.execute(
      `
        INSERT INTO ai_provider_configs (
          provider_key,
          provider_label,
          api_key_encrypted,
          api_code_encrypted,
          base_url,
          model,
          status,
          is_active
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 0)
      `,
      [
        providerKey,
        providerLabel,
        this.encryptSecret(apiKey),
        this.encryptSecret(apiCode),
        baseUrl,
        model,
        status,
      ]
    );

    const [rows] = await this.db.execute<RowDataPacket[]>('SELECT LAST_INSERT_ID() AS id');
    const insertedId = Number(rows[0]?.id || 0);

    if (isActive || (status === 'active' && (await this.countActiveAiProviders()) === 0)) {
      await this.setActiveAiProvider(insertedId);
    }

    return this.getAiProviderSettings();
  }

  async testAiProvider(input: {
    providerKey: string;
    apiKey?: string;
  }) {
    const providerKey = this.normalizeProviderKey(input.providerKey);
    const apiKey = this.normalizeSecretInput(input.apiKey);

    if (!apiKey) {
      throw new BadRequestException('Paste an API key before testing the provider.');
    }

    const modeOptions = await this.runProviderConnectionTest(providerKey, apiKey);
    const normalizedOptions = modeOptions.length > 0 ? modeOptions : AI_PROVIDER_MODE_OPTIONS[providerKey] || [];

    return {
      ok: true,
      providerKey,
      providerLabel: AI_PROVIDER_LABELS[providerKey],
      message: `${AI_PROVIDER_LABELS[providerKey]} accepted the API key.`,
      modeOptions: normalizedOptions,
      defaultModel: normalizedOptions[0] || getDefaultModelForProvider(providerKey),
      testedAt: new Date().toISOString(),
    };
  }

  async updateAiProvider(
    id: number,
    input: {
      providerKey?: string;
      providerLabel?: string;
      apiKey?: string;
      runCode?: string;
      apiCode?: string;
      baseUrl?: string;
      model?: string;
      status?: string;
      isActive?: boolean;
    }
  ) {
    const current = await this.getAiProviderRowOrThrow(id);
    const providerKey = input.providerKey ? this.normalizeProviderKey(input.providerKey) : this.normalizeProviderKey(current.provider_key);
    const providerLabel =
      input.providerLabel !== undefined
        ? this.normalizeOptionalValue(input.providerLabel) || AI_PROVIDER_LABELS[providerKey]
        : current.provider_label;
    const baseUrl =
      input.baseUrl !== undefined
        ? normalizeAiProviderBaseUrl(providerKey, input.baseUrl)
        : normalizeAiProviderBaseUrl(providerKey, current.base_url);
    const model =
      input.model !== undefined
        ? this.normalizeOptionalValue(input.model) || getDefaultModelForProvider(providerKey)
        : String(current.model || '').trim();
    const status = input.status === 'inactive' ? 'inactive' : input.status === 'active' ? 'active' : current.status;
    const nextApiKey = input.apiKey !== undefined ? this.normalizeSecretInput(input.apiKey) : '';
    const nextApiCode =
      input.runCode !== undefined || input.apiCode !== undefined
        ? this.normalizeSecretInput(input.runCode ?? input.apiCode)
        : '';
    const apiKeyEncrypted =
      input.apiKey !== undefined && nextApiKey
        ? this.encryptSecret(nextApiKey)
        : String(current.api_key_encrypted || '');
    const apiCodeEncrypted =
      (input.runCode !== undefined || input.apiCode !== undefined) && nextApiCode
        ? this.encryptSecret(nextApiCode)
        : String(current.api_code_encrypted || '');

    await this.db.execute(
      `
        UPDATE ai_provider_configs
        SET provider_key = ?,
            provider_label = ?,
            api_key_encrypted = ?,
            api_code_encrypted = ?,
            base_url = ?,
            model = ?,
            status = ?
        WHERE id = ?
      `,
      [providerKey, providerLabel, apiKeyEncrypted, apiCodeEncrypted, baseUrl, model, status, id]
    );

    if (input.isActive) {
      await this.setActiveAiProvider(id);
    } else if (status === 'inactive' && current.is_active) {
      await this.db.execute(`UPDATE ai_provider_configs SET is_active = 0 WHERE id = ?`, [id]);
      await this.activateFallbackProvider(id);
    }

    return this.getAiProviderSettings();
  }

  async activateAiProvider(id: number) {
    await this.getAiProviderRowOrThrow(id);
    await this.setActiveAiProvider(id);
    return this.getAiProviderSettings();
  }

  async deleteAiProvider(id: number) {
    const current = await this.getAiProviderRowOrThrow(id);
    await this.db.execute(`DELETE FROM ai_provider_configs WHERE id = ?`, [id]);

    if (current.is_active) {
      await this.activateFallbackProvider(id);
    }

    return this.getAiProviderSettings();
  }

  // OPTIMIZE 10.48: the settings table (a few dozen rows) is kept in memory —
  // read once, updated by every save here, re-read at most every 10 minutes
  // (covers a save made by another server process). Public / payment settings
  // then cost no database statement per request.
  private settingsSnapshot: { at: number; map: Map<string, string> } | null = null;
  private settingsSnapshotLoad: Promise<Map<string, string>> | null = null;

  private async settingsMap(): Promise<Map<string, string>> {
    const snap = this.settingsSnapshot;
    if (snap && Date.now() - snap.at < 10 * 60 * 1000) return snap.map;
    if (!this.settingsSnapshotLoad) {
      this.settingsSnapshotLoad = this.db
        .execute<SettingRow[]>('SELECT setting_key, setting_value FROM system_settings')
        .then(([rows]) => {
          const map = new Map(rows.map((row) => [String(row.setting_key), String(row.setting_value ?? '')]));
          this.settingsSnapshot = { at: Date.now(), map };
          return map;
        })
        .finally(() => { this.settingsSnapshotLoad = null; });
    }
    return this.settingsSnapshotLoad;
  }

  private async getSettingValue(settingKey: string) {
    return ((await this.settingsMap()).get(settingKey) || '').trim();
  }

  private async getSettingMap(settingKeys: string[]) {
    const all = await this.settingsMap();
    const out = new Map<string, string>();
    for (const key of settingKeys) {
      if (all.has(key)) out.set(key, String(all.get(key) || '').trim());
    }
    return out;
  }

  private async getAvailabilityMode(): Promise<AvailabilityMode> {
    return this.normalizeAvailabilityMode(await this.getSettingValue(AVAILABILITY_MODE_SETTING_KEY), 'live');
  }

  private async getAvailabilityUnlockCode() {
    const value = await this.getSettingValue(AVAILABILITY_UNLOCK_CODE_SETTING_KEY);
    // No built-in fallback: a code that ships in the source is a code everyone knows.
    // Until an admin sets one in Settings, the launch screen cannot be unlocked.
    return value ? this.normalizeAvailabilityUnlockCode(value) : '';
  }

  private normalizeAvailabilityMode(value: unknown, fallback?: AvailabilityMode): AvailabilityMode {
    const normalized = String(value || '')
      .trim()
      .toLowerCase()
      .replace(/_/g, '-');

    if ((AVAILABILITY_MODES as readonly string[]).includes(normalized)) {
      return normalized as AvailabilityMode;
    }

    if (fallback) {
      return fallback;
    }

    throw new BadRequestException('Unsupported availability mode');
  }

  private serializeAvailabilitySettings(mode: AvailabilityMode): SerializedAvailabilitySettings {
    return {
      mode,
      isLive: mode === 'live',
      isMaintenance: mode === 'maintenance',
      isComingSoon: mode === 'coming-soon',
      scope: mode === 'maintenance' ? 'all' : mode === 'coming-soon' ? 'website' : 'none',
    };
  }

  private normalizeAvailabilityUnlockCode(value: unknown) {
    const code = String(value || '').trim();
    if (!/^\d{4,20}$/.test(code)) {
      throw new BadRequestException('Unlock code must be 4 to 20 digits');
    }
    return code;
  }

  private normalizeAvailabilityUnlockAttempt(value: unknown) {
    return String(value || '').replace(/\D/g, '').slice(-40);
  }

  private async getRawPaymentSettings(): Promise<PayHerePaymentSettings> {
    // Same for everyone: kept up to an hour, cleared on every settings / admin
    // save (PUT /api/settings/payments clears it), so /subscriptions/me no
    // longer reads the settings table each time. PayHere only; Apple purchase
    // code does not use these.
    return cachedAdminRead('settings.payment', () => this.readPaymentSettings(), 3_600_000);
  }

  private async readPaymentSettings(): Promise<PayHerePaymentSettings> {
    const values = await this.getSettingMap(Object.values(PAYMENT_SETTING_KEYS));
    const encryptedMerchantSecret = values.get(PAYMENT_SETTING_KEYS.merchantSecret) || '';
    const encryptedAppMerchantSecret = values.get(PAYMENT_SETTING_KEYS.appMerchantSecret) || '';
    const appCheckoutMode = (values.get(PAYMENT_SETTING_KEYS.appCheckoutMode) || 'native') === 'web' ? 'web' : 'native';
    const currency = 'LKR';

    return {
      enabled: this.parseBoolean(values.get(PAYMENT_SETTING_KEYS.enabled), false),
      sandboxMode: this.parseBoolean(values.get(PAYMENT_SETTING_KEYS.sandboxMode), true),
      merchantId: values.get(PAYMENT_SETTING_KEYS.merchantId) || '',
      merchantSecret: encryptedMerchantSecret ? this.decryptSecret(encryptedMerchantSecret) : '',
      currency,
      returnUrl: values.get(PAYMENT_SETTING_KEYS.returnUrl) || '',
      cancelUrl: values.get(PAYMENT_SETTING_KEYS.cancelUrl) || '',
      notifyUrl: values.get(PAYMENT_SETTING_KEYS.notifyUrl) || '',
      checkoutTitle: values.get(PAYMENT_SETTING_KEYS.checkoutTitle) || 'xyndrome subscription',
      buttonLabel: values.get(PAYMENT_SETTING_KEYS.buttonLabel) || 'Pay with PayHere',
      supportText:
        values.get(PAYMENT_SETTING_KEYS.supportText) ||
        'Sandbox payments are simulated by PayHere and no real card will be charged.',
      bankTransferDetails: values.get(PAYMENT_SETTING_KEYS.bankTransferDetails) || '',
      autoActivatePaidSubscriptions: this.parseBoolean(values.get(PAYMENT_SETTING_KEYS.autoActivatePaidSubscriptions), true),
      appMerchantSecret: encryptedAppMerchantSecret ? this.decryptSecret(encryptedAppMerchantSecret) : '',
      appCheckoutMode,
    };
  }

  private async getRawSmtpSettings(): Promise<SmtpSettings> {
    const values = await this.getSettingMap(Object.values(SMTP_SETTING_KEYS));
    const encryptedPassword = values.get(SMTP_SETTING_KEYS.password) || '';
    const publicUrl = values.get(SMTP_SETTING_KEYS.publicUrl) ||
      String(this.configService.get<string>('APP_PUBLIC_URL') || 'http://localhost/lms').trim();

    return {
      enabled: this.parseBoolean(values.get(SMTP_SETTING_KEYS.enabled), false),
      host: values.get(SMTP_SETTING_KEYS.host) || '',
      port: Number(values.get(SMTP_SETTING_KEYS.port) || 587),
      security: values.get(SMTP_SETTING_KEYS.security) === 'ssl' ? 'ssl' : 'starttls',
      username: values.get(SMTP_SETTING_KEYS.username) || '',
      password: encryptedPassword ? this.decryptSecret(encryptedPassword) : '',
      fromName: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.fromName)) || 'xyndrome',
      fromEmail: values.get(SMTP_SETTING_KEYS.fromEmail) || '',
      publicUrl,
      subject: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.subject)) || 'Reset your xyndrome password',
      heading: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.heading)) || 'Reset your password',
      intro: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.intro)) || 'We received a request to reset your xyndrome password.',
      buttonLabel: values.get(SMTP_SETTING_KEYS.buttonLabel) || 'Reset password',
      footer: this.normalizeSmtpBrandText(values.get(SMTP_SETTING_KEYS.footer)) || 'If you did not request this, you can safely ignore this email.',
    };
  }

  private normalizeSmtpBrandText(value: string | undefined) {
    let normalized = String(value || '').trim();
    for (const [pattern, replacement] of LEGACY_SMTP_BRAND_REPLACEMENTS) {
      normalized = normalized.replace(pattern, replacement);
    }
    return normalized;
  }

  private renderSmtpTestHtml(settings: SmtpSettings, sentAt: Date) {
    const safe = (value: string) => String(value || '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[char] || char));

    const logoUrl = `${String(settings.publicUrl || '').replace(/\/+$/, '')}/landing/logo.png`;

    return `<!DOCTYPE html>
<html lang="en" style="color-scheme:light only;supported-color-schemes:light only;">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light only" />
    <meta name="supported-color-schemes" content="light only" />
    <style>
      :root { color-scheme: light only; supported-color-schemes: light only; }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#f4f7fb;">
    <div style="margin:0;padding:28px;background:#f4f7fb;font-family:Inter,Arial,sans-serif;color:#0f172a;">
      <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #dbe4ef;border-radius:16px;overflow:hidden;">
        <div style="padding:22px 24px 16px;background:#ffffff;text-align:center;">
          <img src="${safe(logoUrl)}" alt="${safe(settings.fromName)}" width="150" style="display:inline-block;max-width:150px;height:auto;border:0;outline:none;text-decoration:none;" />
        </div>
        <div style="padding:20px 24px;background:#2563eb;color:#ffffff;">
          <h1 style="margin:0;font-size:24px;line-height:1.2;color:#ffffff;">SMTP test email</h1>
        </div>
        <div style="padding:24px;font-size:14px;line-height:1.7;color:#334155;">
          <p style="margin:0 0 14px;color:#334155;">Your xyndrome SMTP settings can send email successfully.</p>
          <p style="margin:0;color:#64748b;">Sent at: ${safe(sentAt.toISOString())}</p>
          <p style="margin:8px 0 0;color:#64748b;">From: ${safe(settings.fromName)} &lt;${safe(settings.fromEmail)}&gt;</p>
        </div>
      </div>
    </div>
  </body>
</html>`;
  }

  private async getRawPopupAlertSettings(): Promise<PopupAlertSettings> {
    const values = await this.getSettingMap(Object.values(POPUP_ALERT_SETTING_KEYS));
    return this.getRawPopupAlertSettingsFromValues(values);
  }

  private getRawPopupAlertSettingsFromValues(values: Map<string, string>): PopupAlertSettings {
    return {
      enabled: this.parseBoolean(values.get(POPUP_ALERT_SETTING_KEYS.enabled), false),
      placement: this.normalizePopupPlacement(values.get(POPUP_ALERT_SETTING_KEYS.placement) || 'landing'),
      title: values.get(POPUP_ALERT_SETTING_KEYS.title) || '',
      body: values.get(POPUP_ALERT_SETTING_KEYS.body) || '',
      buttonLabel: values.get(POPUP_ALERT_SETTING_KEYS.buttonLabel) || '',
      buttonUrl: values.get(POPUP_ALERT_SETTING_KEYS.buttonUrl) || '',
      imageUrl: values.get(POPUP_ALERT_SETTING_KEYS.imageUrl) || '',
      imageAlt: values.get(POPUP_ALERT_SETTING_KEYS.imageAlt) || '',
      imageFileName: values.get(POPUP_ALERT_SETTING_KEYS.imageFileName) || '',
      imageWidth: Number(values.get(POPUP_ALERT_SETTING_KEYS.imageWidth) || 0),
      imageHeight: Number(values.get(POPUP_ALERT_SETTING_KEYS.imageHeight) || 0),
      imageBytes: Number(values.get(POPUP_ALERT_SETTING_KEYS.imageBytes) || 0),
      version: values.get(POPUP_ALERT_SETTING_KEYS.version) || '',
    };
  }

  /** APNs and FCM settings in ONE read (push broadcasts read this once for all phones). */
  async getRawPushSettings(): Promise<{ apns: ApnsSettings; fcm: FcmSettings }> {
    const values = await this.getSettingMap([...Object.values(APNS_SETTING_KEYS), ...Object.values(FCM_SETTING_KEYS)]);
    return { apns: await this.getRawApnsSettings(values), fcm: await this.getRawFcmSettings(values) };
  }

  async getRawApnsSettings(preloaded?: Map<string, string>): Promise<ApnsSettings> {
    const values = preloaded || await this.getSettingMap(Object.values(APNS_SETTING_KEYS));
    const encryptedPrivateKey = values.get(APNS_SETTING_KEYS.privateKey) || '';

    return {
      keyId: values.get(APNS_SETTING_KEYS.keyId) || String(this.configService.get<string>('APNS_KEY_ID') || '').trim(),
      teamId: values.get(APNS_SETTING_KEYS.teamId) || String(this.configService.get<string>('APNS_TEAM_ID') || '').trim(),
      bundleId: values.get(APNS_SETTING_KEYS.bundleId) || String(this.configService.get<string>('APNS_BUNDLE_ID') || 'com.erpm.medical.lms').trim(),
      useSandbox: this.parseBoolean(
        values.get(APNS_SETTING_KEYS.useSandbox) || this.configService.get<string>('APNS_USE_SANDBOX'),
        true
      ),
      privateKeyPath: values.get(APNS_SETTING_KEYS.privateKeyPath) || String(this.configService.get<string>('APNS_PRIVATE_KEY_PATH') || '').trim(),
      privateKey: encryptedPrivateKey
        ? this.decryptSecret(encryptedPrivateKey)
        : String(this.configService.get<string>('APNS_PRIVATE_KEY') || '').replace(/\\n/g, '\n').trim(),
    };
  }

  async getRawFcmSettings(preloaded?: Map<string, string>): Promise<FcmSettings> {
    const values = preloaded || await this.getSettingMap(Object.values(FCM_SETTING_KEYS));
    const encryptedServerKey = values.get(FCM_SETTING_KEYS.serverKey) || '';
    const encryptedServiceAccountJson = values.get(FCM_SETTING_KEYS.serviceAccountJson) || '';

    return {
      projectId: values.get(FCM_SETTING_KEYS.projectId) || String(this.configService.get<string>('FCM_PROJECT_ID') || '').trim(),
      serverKey: encryptedServerKey
        ? this.decryptSecret(encryptedServerKey)
        : String(this.configService.get<string>('FCM_SERVER_KEY') || '').trim(),
      serviceAccountPath: values.get(FCM_SETTING_KEYS.serviceAccountPath) ||
        String(this.configService.get<string>('FCM_SERVICE_ACCOUNT_PATH') || this.configService.get<string>('GOOGLE_APPLICATION_CREDENTIALS') || '').trim(),
      serviceAccountJson: encryptedServiceAccountJson
        ? this.decryptSecret(encryptedServiceAccountJson)
        : String(this.configService.get<string>('FCM_SERVICE_ACCOUNT_JSON') || '').trim(),
    };
  }

  private serializeSmtpSettings(settings: SmtpSettings) {
    return {
      enabled: settings.enabled,
      host: settings.host,
      port: settings.port,
      security: settings.security,
      username: settings.username,
      fromName: settings.fromName,
      fromEmail: settings.fromEmail,
      publicUrl: settings.publicUrl,
      subject: settings.subject,
      heading: settings.heading,
      intro: settings.intro,
      buttonLabel: settings.buttonLabel,
      footer: settings.footer,
      hasPassword: Boolean(settings.password),
      maskedPassword: settings.password ? maskSecret(settings.password) : '',
      configured: Boolean(settings.host && settings.port && settings.username && settings.password && settings.fromEmail),
    };
  }

  private serializePopupAlertSettings(settings: PopupAlertSettings) {
    return {
      enabled: settings.enabled,
      placement: settings.placement,
      title: settings.title,
      body: settings.body,
      buttonLabel: settings.buttonLabel,
      buttonUrl: settings.buttonUrl,
      imageUrl: settings.imageUrl,
      imageAlt: settings.imageAlt,
      imageFileName: settings.imageFileName,
      imageWidth: settings.imageWidth,
      imageHeight: settings.imageHeight,
      imageBytes: settings.imageBytes,
      version: settings.version,
      configured: Boolean(settings.imageUrl),
    };
  }

  private serializePublicPopupAlertSettings(settings: PopupAlertSettings) {
    if (!settings.enabled || !settings.imageUrl) {
      return { enabled: false };
    }

    return this.serializePopupAlertSettings(settings);
  }

  private async writePopupAlertManifest(settings: PopupAlertSettings) {
    const uploadDir = join(process.cwd(), 'uploads', 'marketing-popups');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(
      join(uploadDir, POPUP_ALERT_PUBLIC_MANIFEST_FILE),
      `${JSON.stringify(this.serializePublicPopupAlertSettings(settings))}\n`,
      'utf8'
    );
  }

  private serializeApnsSettings(settings: ApnsSettings) {
    return {
      keyId: settings.keyId,
      teamId: settings.teamId,
      bundleId: settings.bundleId,
      useSandbox: settings.useSandbox,
      privateKeyPath: settings.privateKeyPath,
      hasPrivateKey: Boolean(settings.privateKey),
      maskedPrivateKey: settings.privateKey ? maskSecret(settings.privateKey.replace(/\s+/g, '')) : '',
      configured: Boolean(settings.keyId && settings.teamId && settings.bundleId && (settings.privateKey || settings.privateKeyPath)),
    };
  }

  private serializeFcmSettings(settings: FcmSettings) {
    return {
      projectId: settings.projectId,
      privateKeyPath: settings.serviceAccountPath,
      serviceAccountPath: settings.serviceAccountPath,
      hasServerKey: Boolean(settings.serverKey),
      maskedServerKey: settings.serverKey ? maskSecret(settings.serverKey) : '',
      hasServiceAccountJson: Boolean(settings.serviceAccountJson),
      maskedServiceAccountJson: settings.serviceAccountJson ? maskSecret(settings.serviceAccountJson.replace(/\s+/g, '')) : '',
      configured: Boolean(settings.projectId && (settings.serviceAccountJson || settings.serviceAccountPath || settings.serverKey)),
    };
  }

  private serializePaymentSettings(settings: PayHerePaymentSettings, includeAdminFields: boolean) {
    if (!includeAdminFields) {
      return {
        enabled: settings.enabled,
        currency: settings.currency,
        buttonLabel: settings.buttonLabel,
        bankTransferDetails: settings.bankTransferDetails,
        configured: Boolean(settings.merchantId && settings.merchantSecret),
      };
    }

    return {
      enabled: settings.enabled,
      sandboxMode: settings.sandboxMode,
      currency: settings.currency,
      checkoutTitle: settings.checkoutTitle,
      buttonLabel: settings.buttonLabel,
      supportText: settings.supportText,
      bankTransferDetails: settings.bankTransferDetails,
      configured: Boolean(settings.merchantId && settings.merchantSecret),
      merchantId: settings.merchantId,
      hasMerchantSecret: Boolean(settings.merchantSecret),
      maskedMerchantSecret: settings.merchantSecret ? maskSecret(settings.merchantSecret) : '',
      returnUrl: settings.returnUrl,
      cancelUrl: settings.cancelUrl,
      notifyUrl: settings.notifyUrl,
      autoActivatePaidSubscriptions: settings.autoActivatePaidSubscriptions,
      // Mobile App SDK (native PayHere Flutter SDK)
      appCheckoutMode: settings.appCheckoutMode,
      hasAppMerchantSecret: Boolean(settings.appMerchantSecret),
      maskedAppMerchantSecret: settings.appMerchantSecret ? maskSecret(settings.appMerchantSecret) : '',
    };
  }

  private getPayHereCheckoutUrl(sandboxMode: boolean) {
    return sandboxMode ? 'https://sandbox.payhere.lk/pay/checkout' : 'https://www.payhere.lk/pay/checkout';
  }

  private parseBoolean(value: string | undefined, fallback: boolean) {
    const normalized = String(value || '').trim().toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(normalized)) return true;
    if (['false', '0', 'no', 'off'].includes(normalized)) return false;
    return fallback;
  }

  private normalizeOptionalValue(value?: string | null) {
    const normalized = String(value || '').trim();
    return normalized || '';
  }

  private normalizeWhatsAppNumber(value?: string | null) {
    const normalized = this.normalizeOptionalValue(value);
    if (!normalized) {
      return '';
    }

    return normalized.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
  }

  private normalizePopupPlacement(value?: string | null): PopupAlertSettings['placement'] {
    const normalized = String(value || '').trim().toLowerCase();
    return ['landing', 'login', 'app', 'all'].includes(normalized)
      ? normalized as PopupAlertSettings['placement']
      : 'landing';
  }

  private async savePopupAlertImage(dataUrl: string) {
    const match = String(dataUrl || '').match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      throw new BadRequestException('Popup image must be a JPG, PNG, or WEBP file');
    }

    const mimeType = match[1];
    const extension = POPUP_ALERT_ALLOWED_IMAGE_TYPES[mimeType];
    const buffer = Buffer.from(match[2], 'base64');
    if (!extension || buffer.length === 0) {
      throw new BadRequestException('Popup image could not be read');
    }
    if (buffer.length > POPUP_ALERT_MAX_IMAGE_BYTES) {
      throw new BadRequestException('Popup image must be 2 MB or smaller');
    }

    const dimensions = this.readImageDimensions(buffer, mimeType);
    if (!dimensions.width || !dimensions.height) {
      throw new BadRequestException('Popup image file contents do not match the selected file type');
    }
    const uploadDir = join(process.cwd(), 'uploads', 'marketing-popups');
    await mkdir(uploadDir, { recursive: true });
    const imageFileName = `${Date.now()}-${randomUUID()}.${extension}`;
    await writeFile(join(uploadDir, imageFileName), buffer, { flag: 'wx' });

    return {
      imageUrl: `/api/uploads/marketing-popups/${imageFileName}`,
      imageFileName,
      imageWidth: dimensions.width,
      imageHeight: dimensions.height,
      imageBytes: buffer.length,
    };
  }

  private readImageDimensions(buffer: Buffer, mimeType: string) {
    if (mimeType === 'image/png' && buffer.length >= 24 && buffer.toString('ascii', 1, 4) === 'PNG') {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }

    if (mimeType === 'image/webp' && buffer.length >= 30 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buffer.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && buffer.length >= 30) {
        return {
          width: 1 + buffer.readUIntLE(24, 3),
          height: 1 + buffer.readUIntLE(27, 3),
        };
      }
      if (chunk === 'VP8 ' && buffer.length >= 30) {
        return {
          width: buffer.readUInt16LE(26) & 0x3fff,
          height: buffer.readUInt16LE(28) & 0x3fff,
        };
      }
      if (chunk === 'VP8L' && buffer.length >= 25) {
        const bits = buffer.readUInt32LE(21);
        return {
          width: (bits & 0x3fff) + 1,
          height: ((bits >> 14) & 0x3fff) + 1,
        };
      }
    }

    if (mimeType === 'image/jpeg' && buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
      let offset = 2;
      while (offset < buffer.length - 9) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buffer[offset + 1];
        const length = buffer.readUInt16BE(offset + 2);
        if (length < 2) break;
        if (marker >= 0xc0 && marker <= 0xc3) {
          return {
            width: buffer.readUInt16BE(offset + 7),
            height: buffer.readUInt16BE(offset + 5),
          };
        }
        offset += 2 + length;
      }
    }

    return { width: 0, height: 0 };
  }

  private toWhatsAppUrl(value?: string | null) {
    const normalized = this.normalizeWhatsAppNumber(value);
    if (!normalized) {
      return '';
    }

    const digits = normalized.replace(/\D/g, '');
    return digits ? `https://wa.me/${digits}` : '';
  }

  private normalizeSecretInput(value?: string | null) {
    return value === undefined ? '' : String(value || '').trim();
  }

  private normalizeProviderKey(value: string) {
    const normalized = String(value || '').trim().toLowerCase();
    if (!isAiProviderKey(normalized)) {
      throw new BadRequestException('Unsupported AI provider');
    }

    return normalized;
  }

  private async saveSettingValue(settingKey: string, settingValue: string) {
    await this.db.execute(
      `
        INSERT INTO system_settings (setting_key, setting_value)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)
      `,
      [settingKey, settingValue]
    );
    this.settingsSnapshot?.map.set(settingKey, settingValue);
  }

  private async listAiProviders() {
    const [rows] = await this.db.execute<AiProviderRow[]>(
      `
        SELECT
          id,
          provider_key,
          provider_label,
          api_key_encrypted,
          api_code_encrypted,
          base_url,
          model,
          status,
          is_active,
          created_at,
          updated_at
        FROM ai_provider_configs
        ORDER BY is_active DESC, updated_at DESC, id DESC
      `
    );

    return rows.map((row) => this.serializeAiProvider(row));
  }

  private serializeAiProvider(row: AiProviderRow) {
    const apiKey = this.decryptSecret(String(row.api_key_encrypted || ''));
    const apiCode = this.decryptSecret(String(row.api_code_encrypted || ''));
    const providerKey = isAiProviderKey(String(row.provider_key || '').trim().toLowerCase())
      ? (String(row.provider_key || '').trim().toLowerCase() as AiProviderKey)
      : 'openrouter';

    return {
      id: row.id,
      providerKey,
      providerLabel: String(row.provider_label || '').trim() || AI_PROVIDER_LABELS[providerKey],
      baseUrl: normalizeAiProviderBaseUrl(providerKey, row.base_url),
      model: String(row.model || '').trim() || getDefaultModelForProvider(providerKey),
      status: row.status,
      isActive: Boolean(row.is_active),
      hasApiKey: Boolean(apiKey),
      hasRunCode: Boolean(apiCode),
      maskedApiKey: apiKey ? maskSecret(apiKey) : '',
      maskedRunCode: apiCode ? maskSecret(apiCode) : '',
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private decryptSecret(value: string) {
    try {
      return decryptSecret(value, this.getEncryptionSecret());
    } catch {
      return '';
    }
  }

  private encryptSecret(value: string) {
    return encryptSecret(value, this.getEncryptionSecret());
  }

  private getEncryptionSecret() {
    const configured = String(this.configService.get<string>('SETTINGS_ENCRYPTION_KEY') || '').trim();
    const nodeEnv = String(this.configService.get<string>('NODE_ENV') || 'development').trim();
    if (!configured && nodeEnv === 'production') {
      throw new BadRequestException('SETTINGS_ENCRYPTION_KEY must be configured before managing AI provider secrets');
    }
    return configured || 'lms-dev-settings-key-change-me';
  }

  private async countActiveAiProviders() {
    const [rows] = await this.db.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM ai_provider_configs WHERE is_active = 1 AND status = 'active'`
    );
    return Number(rows[0]?.total || 0);
  }

  private async getAiProviderRowOrThrow(id: number) {
    const [rows] = await this.db.execute<AiProviderRow[]>(
      `
        SELECT
          id,
          provider_key,
          provider_label,
          api_key_encrypted,
          api_code_encrypted,
          base_url,
          model,
          status,
          is_active,
          created_at,
          updated_at
        FROM ai_provider_configs
        WHERE id = ?
        LIMIT 1
      `,
      [id]
    );

    if (!rows[0]) {
      throw new NotFoundException('AI provider configuration not found');
    }

    return rows[0];
  }

  private async setActiveAiProvider(id: number) {
    await this.db.execute(`UPDATE ai_provider_configs SET is_active = 0`);
    await this.db.execute(
      `
        UPDATE ai_provider_configs
        SET is_active = 1,
            status = 'active'
        WHERE id = ?
      `,
      [id]
    );
  }

  private async activateFallbackProvider(excludedId: number) {
    const [rows] = await this.db.execute<AiProviderRow[]>(
      `
        SELECT id
        FROM ai_provider_configs
        WHERE id <> ? AND status = 'active'
        ORDER BY updated_at DESC, id DESC
        LIMIT 1
      `,
      [excludedId]
    );

    const fallbackId = Number(rows[0]?.id || 0);
    if (fallbackId > 0) {
      await this.setActiveAiProvider(fallbackId);
    }
  }

  private async runProviderConnectionTest(providerKey: AiProviderKey, apiKey: string) {
    try {
      switch (providerKey) {
        case 'openai':
          return await this.testOpenAiKey(apiKey);
        case 'claude':
          return await this.testClaudeKey(apiKey);
        case 'gemini':
          return await this.testGeminiKey(apiKey);
        case 'openrouter':
        default:
          return await this.testOpenRouterKey(apiKey);
      }
    } catch (error) {
      if (error instanceof BadGatewayException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadGatewayException(this.formatProviderConnectionError(AI_PROVIDER_LABELS[providerKey], error));
    }
  }

  private async testOpenRouterKey(apiKey: string) {
    const response = await fetch('https://openrouter.ai/api/v1/models', {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      throw new BadGatewayException(this.extractProviderTestError('OpenRouter', response.status));
    }
    const payload = await response.json().catch(() => null);
    return this.extractModelIds(payload?.data, ['id']);
  }

  private async testOpenAiKey(apiKey: string) {
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      throw new BadGatewayException(this.extractProviderTestError('OpenAI', response.status));
    }
    const payload = await response.json().catch(() => null);
    return this.extractModelIds(payload?.data, ['id'], ['gpt', 'o1', 'o3', 'o4']);
  }

  private async testClaudeKey(apiKey: string) {
    const response = await fetch('https://api.anthropic.com/v1/models', {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
    });

    if (!response.ok) {
      throw new BadGatewayException(this.extractProviderTestError('Claude', response.status));
    }
    const payload = await response.json().catch(() => null);
    return this.extractModelIds(payload?.data, ['id', 'name'], ['claude']);
  }

  private async testGeminiKey(apiKey: string) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);

    if (!response.ok) {
      throw new BadGatewayException(this.extractProviderTestError('Gemini', response.status));
    }
    const payload = await response.json().catch(() => null);
    return (Array.isArray(payload?.models) ? payload.models : [])
      .filter((model: any) =>
        Array.isArray(model?.supportedGenerationMethods) && model.supportedGenerationMethods.includes('generateContent')
      )
      .map((model: any) => String(model?.name || '').replace(/^models\//, '').trim())
      .filter((value: string) => value.startsWith('gemini-'))
      .slice(0, 30);
  }

  private extractProviderTestError(providerLabel: string, statusCode: number) {
    if (statusCode === 401) {
      return `${providerLabel} rejected the API key.`;
    }

    if (statusCode === 403) {
      return `${providerLabel} denied access for this API key.`;
    }

    if (statusCode === 429) {
      return `${providerLabel} rate limit or quota was hit while testing the key.`;
    }

    return `${providerLabel} key test failed with status ${statusCode}.`;
  }

  private formatProviderConnectionError(providerLabel: string, error: unknown) {
    const message = error instanceof Error ? error.message : String(error || 'Unknown error');
    const normalized = message.toLowerCase();

    if (
      normalized.includes('socket connection was closed') ||
      normalized.includes('connectionclosed') ||
      normalized.includes('fetch failed') ||
      normalized.includes('econnreset')
    ) {
      return `${providerLabel} could not be reached. Check internet, VPN/proxy/firewall, DNS, or provider availability.`;
    }

    if (normalized.includes('abort') || normalized.includes('timeout') || normalized.includes('timed out')) {
      return `${providerLabel} did not respond in time. Try again or choose a faster model/provider.`;
    }

    return `${providerLabel} connection test failed: ${message}`;
  }

  private extractModelIds(rows: any, candidateKeys: string[], requiredFragments: string[] = []) {
    if (!Array.isArray(rows)) {
      return [];
    }

    return rows
      .map((row) => {
        for (const key of candidateKeys) {
          const value = String(row?.[key] || '').trim();
          if (value) {
            return value;
          }
        }

        return '';
      })
      .filter((value) =>
        value &&
        (requiredFragments.length === 0 ||
          requiredFragments.some((fragment) => value.toLowerCase().includes(fragment.toLowerCase())))
      )
      .slice(0, 30);
  }
}

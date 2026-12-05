import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Headers, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Put, Query, Res, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { RequirePermissions } from '../auth/permissions.decorator';
import { isStaffRole, roleHasPermission } from '../auth/role-permissions';
import { RedeemAppleTransactionDto } from './dto/apple-iap.dto';
import { AssignSubscriptionDto } from './dto/assign-subscription.dto';
import { ManualPaymentRequestDto } from './dto/manual-payment-request.dto';
import { RequestSubscriptionDto } from './dto/request-subscription.dto';
import { ResolveSubscriptionRequestDto } from './dto/resolve-subscription-request.dto';
import { CancelSubscriptionDto, ExtendSubscriptionDto, RenewSubscriptionDto, UpdateSubscriptionPaymentDto } from './dto/subscription-action.dto';
import { SubscriptionCouponDto } from './dto/subscription-coupon.dto';
import { SubscriptionsService } from './subscriptions.service';

@Controller(['subscriptions', 'subscritions'])
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly authService: AuthService
  ) {}

  @Get('admin/meta')
  @RequirePermissions('subscriptions.manage')
  async getAdminMeta(@Headers('authorization') authorization?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.getAdminMeta();
  }

  @Get()
  async defaultList(
    @Headers('authorization') authorization?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
    @Query('offset') offset?: string
  ) {
    const user = await this.authService.requireFreshUser(authorization);
    if (isStaffRole(user.role)) {
      if (user.status !== 'active') {
        throw new UnauthorizedException('Admin access is required');
      }
      if (!roleHasPermission(user.role, 'subscriptions.manage')) {
        throw new ForbiddenException('Your role does not have permission for this action');
      }
      return this.subscriptionsService.findAdminList({
        limit: this.parsePositiveNumber(limit),
        page: this.parsePositiveNumber(page),
        offset: this.parseNonNegativeNumber(offset),
      });
    }
    return this.subscriptionsService.getStudentBilling(user.id);
  }

  @Get('admin')
  @RequirePermissions('subscriptions.manage')
  async findAdminList(
    @Headers('authorization') authorization?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
    @Query('offset') offset?: string
  ) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.findAdminList({
      limit: this.parsePositiveNumber(limit),
      page: this.parsePositiveNumber(page),
      offset: this.parseNonNegativeNumber(offset),
    });
  }

  @Get('admin/overview')
  @RequirePermissions('subscriptions.manage')
  async adminOverview(@Headers('authorization') authorization?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.adminSubscriptionsOverview();
  }

  @Get('admin/paid')
  @RequirePermissions('subscriptions.manage')
  async findAdminPaidList(@Headers('authorization') authorization?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.findAdminPaidList();
  }

  @Get('admin/payment-totals')
  @RequirePermissions('subscriptions.manage')
  async paymentTotals(@Headers('authorization') authorization?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.paymentTotals();
  }

  @Get('admin/students')
  @RequirePermissions('subscriptions.manage')
  async searchStudents(@Headers('authorization') authorization?: string, @Query('q') q?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.searchStudentsForAssign(q);
  }

  @Get('admin/lessons')
  @RequirePermissions('subscriptions.manage')
  async findLessonTitles(@Headers('authorization') authorization?: string, @Query('ids') ids?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.findLessonTitles(
      ids === undefined ? undefined : String(ids).split(',').map((v) => Number(v)).filter((v) => Number.isInteger(v) && v > 0));
  }

  @Get('admin/requests')
  @RequirePermissions('subscriptions.manage')
  async findAdminRequests(@Headers('authorization') authorization?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.findAdminRequests();
  }

  @Get('admin/audit')
  @RequirePermissions('subscriptions.manage')
  async findAuditEvents(@Headers('authorization') authorization?: string, @Query('limit') limit?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.findAuditEvents(limit ? Number(limit) : undefined);
  }

  @Get('admin/coupons')
  @RequirePermissions('subscriptions.manage')
  async findCoupons(@Headers('authorization') authorization?: string) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.findCoupons();
  }

  @Get('admin/invoices/:invoiceId')
  @RequirePermissions('subscriptions.manage')
  async findInvoice(
    @Headers('authorization') authorization: string | undefined,
    @Param('invoiceId') invoiceId: string
  ) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.findInvoice(invoiceId);
  }

  @Get('admin/payment-proofs/:invoiceId')
  @RequirePermissions('subscriptions.manage')
  async downloadPaymentProof(
    @Headers('authorization') authorization: string | undefined,
    @Param('invoiceId') invoiceId: string,
    @Res() response: any
  ) {
    await this.authService.requireAdmin(authorization);
    const proof = await this.subscriptionsService.getPaymentProofFile(invoiceId);
    const safeFileName = String(proof.fileName || 'payment-proof').replace(/["\r\n]+/g, '_');
    response.setHeader('Content-Type', proof.mimeType || 'application/octet-stream');
    response.setHeader('Content-Disposition', `inline; filename="${safeFileName}"`);
    response.setHeader('Cache-Control', 'private, max-age=60');
    response.send(proof.buffer);
  }

  @Post('admin/coupons')
  @RequirePermissions('subscriptions.manage')
  async createCoupon(@Headers('authorization') authorization: string | undefined, @Body() dto: SubscriptionCouponDto) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.createCoupon(dto, admin.id);
  }

  @Put('admin/coupons/:id')
  @RequirePermissions('subscriptions.manage')
  async updateCoupon(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SubscriptionCouponDto
  ) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.updateCoupon(id, dto, admin.id);
  }

  @Delete('admin/coupons/:id')
  @RequirePermissions('subscriptions.manage')
  async deleteCoupon(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number
  ) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.deleteCoupon(id, admin.id);
  }

  @Post('assign')
  @RequirePermissions('subscriptions.manage')
  async assign(@Headers('authorization') authorization: string | undefined, @Body() dto: AssignSubscriptionDto) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.assign(dto, admin.id);
  }

  @Post('request')
  async requestUpgrade(@Headers('authorization') authorization: string | undefined, @Body() dto: RequestSubscriptionDto) {
    const student = await this.authService.requireFreshStudent(authorization);
    return this.subscriptionsService.requestUpgrade(student.id, dto);
  }

  @Post('checkout/coupon-preview')
  async previewCheckoutCoupon(@Headers('authorization') authorization: string | undefined, @Body() dto: RequestSubscriptionDto) {
    const student = await this.authService.requireFreshStudent(authorization);
    return this.subscriptionsService.previewCheckoutCoupon(student.id, dto);
  }

  @Post('coupon-approval/request')
  async requestCouponApproval(@Headers('authorization') authorization: string | undefined, @Body() dto: RequestSubscriptionDto) {
    const student = await this.authService.requireFreshStudent(authorization);
    return this.subscriptionsService.requestCouponApproval(student.id, dto);
  }

  @Post('payhere/initiate')
  async initiatePayHereCheckout(@Headers('authorization') authorization: string | undefined, @Body() dto: RequestSubscriptionDto) {
    const student = await this.authService.requireFreshStudent(authorization);
    return this.subscriptionsService.initiatePayHereCheckout(student.id, dto.planId, dto);
  }

  @Post('manual-payment/request')
  async requestManualPayment(@Headers('authorization') authorization: string | undefined, @Body() dto: ManualPaymentRequestDto) {
    const student = await this.authService.requireFreshStudent(authorization);
    return this.subscriptionsService.requestManualPayment(student.id, dto, student);
  }

  @Delete('requests/:id')
  async cancelStudentPendingInvoice(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number
  ) {
    const student = await this.authService.requireFreshStudent(authorization);
    return this.subscriptionsService.cancelStudentPendingInvoice(student.id, id);
  }

  @Post('payhere/notify')
  async handlePayHereNotify(@Body() body: Record<string, string | undefined>) {
    return this.subscriptionsService.handlePayHereNotification(body);
  }

  /**
   * Redeem an Apple in-app purchase for the signed-in student. The body carries
   * only Apple's signed transaction; plan, price, and expiry are all derived
   * server-side from the verified payload.
   */
  @Post('apple/verify')
  async redeemAppleTransaction(
    @Headers('authorization') authorization: string | undefined,
    @Body() dto: RedeemAppleTransactionDto
  ) {
    const student = await this.authService.requireFreshStudent(authorization);
    return this.subscriptionsService.redeemAppleTransaction(student.id, dto.signedTransaction);
  }

  /**
   * Apple in-app purchases for the admin panel. Read-only: nothing here can
   * grant or revoke access, which is Apple's and the redemption path's job.
   */
  @Get('apple/transactions')
  @RequirePermissions('subscriptions.manage')
  async listAppleTransactions(
    @Headers('authorization') authorization: string | undefined,
    @Query('limit') limit?: string,
    @Query('environment') environment?: string,
    @Query('search') search?: string
  ) {
    await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.listAppleTransactions({
      limit: limit ? Number(limit) : undefined,
      environment,
      search,
    });
  }

  /**
   * App Store Server Notifications V2. Called by Apple, so there is no bearer
   * token — the JWS signature is the authentication. Deliberately takes a raw
   * body rather than a DTO: the global ValidationPipe runs with
   * `forbidNonWhitelisted`, so a future extra field from Apple would otherwise
   * 400 and make Apple retry forever.
   */
  // Apple's V2 contract is an HTTP 200 acknowledgement. Nest answers a @Post
  // with 201 Created by default, which Apple treats as a delivery failure and
  // retries for days — so every renewal, expiry and refund would arrive over
  // and over while never being marked delivered.
  @HttpCode(HttpStatus.OK)
  @Post('apple/notifications')
  async handleAppleNotification(@Body() body: Record<string, unknown>) {
    const signedPayload = typeof body?.signedPayload === 'string' ? body.signedPayload : '';
    if (!signedPayload) {
      throw new BadRequestException('Missing signedPayload.');
    }
    return this.subscriptionsService.handleAppleNotification(signedPayload);
  }

  @Patch('requests/:id/resolve')
  @RequirePermissions('subscriptions.manage')
  async resolveRequest(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResolveSubscriptionRequestDto
  ) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.resolveRequest(id, dto.status, dto.adminNote, admin.id);
  }

  @Patch(':id/extend')
  @RequirePermissions('subscriptions.manage')
  async extend(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ExtendSubscriptionDto
  ) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.extendSubscription(id, dto.days, dto.notes, admin.id);
  }

  @Patch(':id/renew')
  @RequirePermissions('subscriptions.manage')
  async renew(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RenewSubscriptionDto
  ) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.renewSubscription(id, dto, admin.id);
  }

  @Patch(':id/cancel')
  @RequirePermissions('subscriptions.manage')
  async cancel(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelSubscriptionDto
  ) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.cancelSubscription(id, dto.notes, admin.id);
  }

  @Patch(':id/payment')
  @RequirePermissions('subscriptions.manage')
  async updatePayment(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSubscriptionPaymentDto
  ) {
    const admin = await this.authService.requireAdmin(authorization);
    return this.subscriptionsService.updatePayment(id, dto, admin.id);
  }

  @Get('me')
  async getMine(@Headers('authorization') authorization?: string, @Query('view') view?: string) {
    // 10.56: the app's Subscription page needs only the student's current
    // plan — signed-token check (no read) + one indexed statement. The
    // website and older app builds keep the full reply.
    if (view === 'app') {
      const student = await this.authService.requireStudent(authorization);
      await this.subscriptionsService.notePlansOpened(Number(student.id));
      return this.subscriptionsService.getStudentCurrentPlanForApp(Number(student.id));
    }
    const student = await this.authService.requireFreshStudent(authorization);
    await this.subscriptionsService.notePlansOpened(Number(student.id));
    return this.subscriptionsService.getStudentBilling(student.id);
  }

  private parsePositiveNumber(raw?: string) {
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) {
      return undefined;
    }
    return Math.trunc(value);
  }

  private parseNonNegativeNumber(raw?: string) {
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0) {
      return undefined;
    }
    return Math.trunc(value);
  }
}

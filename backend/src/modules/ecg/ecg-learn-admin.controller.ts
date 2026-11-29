import { Body, Controller, Get, Headers, Param, Patch, Post, Put, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import { EcgLearnService, EcgLearnLessonInput } from './ecg-learn.service';

/**
 * Admin — ECG Learn lessons (docs/ecg/ECG_LEARN_PLAN.md phase 2/3).
 * Every write here is under /api/admin, so main.ts raises the content version
 * after it, which drops the students' in-memory bundle.
 * Static routes (reorder, home, import, images) come before ':slug'.
 */
@Controller('admin/ecg/learn')
export class EcgLearnAdminController {
  constructor(
    private readonly svc: EcgLearnService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  async list(@Req() req: Request, @Headers('authorization') auth?: string) {
    await this.authService.requireAdmin(auth);
    const data = await this.svc.listAdmin();
    // Signed preview URLs for the admin's thumbnails (same route students use).
    const urls = this.svc.imageUrls(baseUrl(req), Object.fromEntries(data.images.map((i) => [i.slot, { ts: i.stamp, file: i.file }])));
    return { ...data, images: data.images.map((i) => ({ ...i, url: urls[i.slot] })) };
  }

  @Put('reorder')
  async reorder(@Body() body: { slugs?: string[] }, @Headers('authorization') auth?: string) {
    await this.authService.requireAdmin(auth);
    return this.svc.reorder(body?.slugs);
  }

  @Put('home')
  async saveHome(@Body() body: { home?: unknown }, @Headers('authorization') auth?: string) {
    await this.authService.requireAdmin(auth);
    return this.svc.saveHome(body?.home);
  }

  @Post('import')
  async importAll(@Body() body: { home?: unknown; lessons?: unknown }, @Headers('authorization') auth?: string) {
    await this.authService.requireAdmin(auth);
    return this.svc.importAll(body || {});
  }

  @Put('images/:slot')
  async saveImage(
    @Param('slot') slot: string,
    @Body() body: { dataUrl?: string },
    @Headers('authorization') auth?: string,
  ) {
    await this.authService.requireAdmin(auth);
    return this.svc.saveImage(slot, body?.dataUrl);
  }

  @Get(':slug')
  async get(@Param('slug') slug: string, @Headers('authorization') auth?: string) {
    await this.authService.requireAdmin(auth);
    return this.svc.getAdmin(slug);
  }

  @Put(':slug')
  async save(
    @Param('slug') slug: string,
    @Body() body: EcgLearnLessonInput,
    @Headers('authorization') auth?: string,
  ) {
    await this.authService.requireAdmin(auth);
    return this.svc.saveLesson(slug, body || {});
  }

  @Patch(':slug/toggle')
  async toggle(
    @Param('slug') slug: string,
    @Body() body: { is_active?: boolean },
    @Headers('authorization') auth?: string,
  ) {
    await this.authService.requireAdmin(auth);
    return this.svc.setActive(slug, body?.is_active !== false);
  }
}

function baseUrl(req: Request) {
  const host = req.get('host');
  if (host) {
    const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
    return `${proto}://${host}`;
  }
  return String(process.env.API_PUBLIC_URL || process.env.APP_PUBLIC_URL || '')
    .trim().replace(/\/api\/?$/, '').replace(/\/+$/, '');
}

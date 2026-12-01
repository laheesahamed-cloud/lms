import { Controller, Get, Param, ParseIntPipe, Query, Headers, Req, Res, NotFoundException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { isValidMediaSignature } from '../../common/utils/signed-media.util';
import { AuthService } from '../auth/auth.service';
import { EcgService } from './ecg.service';
import { EcgLearnService } from './ecg-learn.service';

@Controller('ecg')
export class EcgController {
  constructor(
    private readonly svc: EcgService,
    private readonly authService: AuthService,
    private readonly learn: EcgLearnService,
  ) {}

  /** Same host-based root the OSCE images use, so the phone can reach it. */
  private baseUrl(req: Request) {
    const host = req.get('host');
    if (host) {
      const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
      return `${proto}://${host}`;
    }
    return String(process.env.API_PUBLIC_URL || process.env.APP_PUBLIC_URL || '')
      .trim().replace(/\/api\/?$/, '').replace(/\/+$/, '');
  }

  /**
   * ECG Learn: every active lesson in one reply, from server memory (0 rows
   * once built for this content version). Plan holders only — read from the
   * signed token's access profile, no SQL. ?v=<version the phone holds>
   * answers { unchanged: true } when nothing changed.
   */
  @Get('learn')
  async learnBundle(
    @Req() req: Request,
    @Query('v') v?: string,
    @Headers('authorization') auth?: string,
  ) {
    const user: any = await this.authService.requireStudent(auth);
    const hasPlan = !!(user?.__accessProfile?.hasActiveSubscription ?? user?.hasActiveSubscription);
    const bundle = await this.learn.bundle();
    if (!hasPlan) return { version: bundle.version, needsPlan: true };
    if (v && Number(v) === bundle.version) return { version: bundle.version, unchanged: true };
    return {
      version: bundle.version,
      home: bundle.home,
      lessons: bundle.lessons,
      // Lessons use only their own pictures; real-* media belongs to Library cards.
      images: this.learn.imageUrls(this.baseUrl(req), Object.fromEntries(
        Object.entries(bundle.imageStamps).filter(([slot]) => !slot.startsWith('real-')),
      )),
    };
  }

  /**
   * Practice Cases + Quick Quiz pool: every active real-ECG card with its topic
   * and quiz answer (annotations.realEcg.dx), signed media URLs. From server
   * memory (0 rows warm). Plan holders only; ?v=<version> answers unchanged.
   */
  @Get('practice')
  async practice(
    @Req() req: Request,
    @Query('v') v?: string,
    @Headers('authorization') auth?: string,
  ) {
    const user: any = await this.authService.requireStudent(auth);
    const hasPlan = !!(user?.__accessProfile?.hasActiveSubscription ?? user?.hasActiveSubscription);
    const pool = await this.learn.practicePool();
    if (!hasPlan) return { version: pool.version, needsPlan: true };
    if (v && Number(v) === pool.version) return { version: pool.version, unchanged: true };
    return { version: pool.version, cards: await this.learn.resolveCardMedia(this.baseUrl(req), pool.cards) };
  }

  /** A lesson image. No login header (an image widget sends none): signed URL only. */
  @Get('learn/image/:slot')
  async learnImage(
    @Param('slot') slot: string,
    @Query('s') sig: string | undefined,
    @Res() res: Response,
  ) {
    if (!isValidMediaSignature(`ecg-learn:${slot}`, sig)) throw new NotFoundException('Image not found');
    const found = await this.learn.imageBytes(slot);
    if (!found) throw new NotFoundException('Image not found');
    res.setHeader('Content-Type', found.mime);
    res.setHeader('Content-Length', String(found.buffer.length));
    // The URL carries the image's stamp (&v=), so a replaced image gets a new URL.
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(found.buffer);
  }

  // ── list numbered topics ──
  @Get('topics')
  async topics(@Headers('authorization') auth?: string) {
    await this.authService.requireStudent(auth);
    const topics = await this.svc.listTopics();
    return { topics };
  }

  // ── one topic + its cards ──
  @Get('topics/:id')
  async topic(
    @Req() req: Request,
    @Param('id', ParseIntPipe) id: number,
    @Headers('authorization') auth?: string,
  ) {
    await this.authService.requireStudent(auth);
    const data = await this.svc.getTopicWithCards(id);
    if (!data) return { topic: null, cards: [] };
    // Real ECG cards keep their media in ecg_learn_images: signed URLs here.
    return { ...data, cards: await this.learn.resolveCardMedia(this.baseUrl(req), data.cards) };
  }

  // ── quiz batch ──
  @Get('quiz')
  async quiz(
    @Query('count') count = '10',
    @Headers('authorization') auth?: string,
  ) {
    await this.authService.requireStudent(auth);
    return this.svc.getQuizBatch(Number(count));
  }
}

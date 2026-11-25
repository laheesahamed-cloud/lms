import { Body, Controller, Get, Headers, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { FlashcardsService } from './flashcards.service';
import { SubmitReviewsDto } from './dto/submit-reviews.dto';

function rawToken(authorization: string | undefined) {
  return authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
}

function parseNoteIds(value: string | undefined): number[] {
  return String(value || '')
    .split(',')
    .map((part) => Number(part.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

@Controller('flashcards')
export class FlashcardsController {
  constructor(
    private readonly svc: FlashcardsService,
    private readonly authService: AuthService,
  ) {}

  @Get('decks')
  async decks(@Headers('authorization') auth?: string, @Headers('x-app-client') appClient?: string) {
    const student = await this.authService.requireStudent(auth);
    return this.svc.listDecks(student.id, rawToken(auth), appClient);
  }

  // Phone-side flashcards: a lesson's cards (downloaded once, kept on the
  // phone) and the student's review history (imported once).
  @Get('cards')
  async cards(
    @Query('lessonIds') lessonIds: string | undefined,
    @Headers('authorization') auth?: string,
    @Headers('x-app-client') appClient?: string,
  ) {
    const student = await this.authService.requireStudent(auth);
    const ids = String(lessonIds || '').split(',').map((v) => Number(v.trim()));
    return this.svc.cardsForLessons(Number(student.id), ids, appClient);
  }

  // "Study 20" mixed across all courses: only the chosen cards, never whole
  // lessons. pick=lessonId:k,…  ids=lessonId:cardId,…  seen=cardId,…
  @Get('pick')
  async pick(
    @Query('pick') pick: string | undefined,
    @Query('ids') ids: string | undefined,
    @Query('seen') seen: string | undefined,
    @Headers('authorization') auth?: string,
    @Headers('x-app-client') appClient?: string,
  ) {
    const student = await this.authService.requireStudent(auth);
    const pairs = (v: string | undefined) => String(v || '').split(',').map((p) => p.split(':').map((n) => Number(n)))
      .filter(([a, b]) => Number.isInteger(a) && a > 0 && Number.isInteger(b) && b > 0);
    const pickMap = new Map<number, number>();
    for (const [lessonId, k] of pairs(pick)) pickMap.set(lessonId, Math.min(20, (pickMap.get(lessonId) || 0) + k));
    const idMap = new Map<number, number[]>();
    for (const [lessonId, cardId] of pairs(ids).slice(0, 100)) idMap.set(lessonId, [...(idMap.get(lessonId) || []), cardId]);
    const seenSet = new Set(String(seen || '').split(',').map((v) => Number(v)).filter((n) => Number.isInteger(n) && n > 0));
    return this.svc.pickCards(Number(student.id), { pick: pickMap, ids: idMap, seen: seenSet }, appClient);
  }

  @Get('reviews/export')
  async exportReviews(@Headers('authorization') auth?: string) {
    const student = await this.authService.requireStudent(auth);
    return this.svc.exportReviews(Number(student.id));
  }

  @Get('queue')
  async queue(
    @Query('noteIds') noteIds: string,
    @Query('limit') limit: string,
    @Query('newLimit') newLimit: string,
    @Headers('authorization') auth?: string,
    @Headers('x-app-client') appClient?: string,
  ) {
    const student = await this.authService.requireStudent(auth);
    return this.svc.getQueue(student.id, rawToken(auth), {
      noteIds: parseNoteIds(noteIds),
      limit: limit ? Number(limit) : undefined,
      newLimit: newLimit ? Number(newLimit) : undefined,
    }, appClient);
  }

  @Post('reviews')
  async submit(@Body() dto: SubmitReviewsDto, @Headers('authorization') auth?: string) {
    const student = await this.authService.requireStudent(auth);
    return this.svc.submitReviews(student.id, dto.reviews);
  }

  @Post('reviews/undo')
  async undo(@Body('cardId', ParseIntPipe) cardId: number, @Headers('authorization') auth?: string) {
    const student = await this.authService.requireStudent(auth);
    return this.svc.undo(student.id, cardId);
  }

  @Post('cards/:cardId/flags')
  async flags(
    @Param('cardId', ParseIntPipe) cardId: number,
    @Body() body: { suspended?: boolean; buried?: boolean },
    @Headers('authorization') auth?: string,
  ) {
    const student = await this.authService.requireStudent(auth);
    return this.svc.setCardFlags(student.id, cardId, {
      suspended: body?.suspended,
      buried: body?.buried,
    });
  }

  @Get('stats')
  async stats(@Headers('authorization') auth?: string) {
    const student = await this.authService.requireStudent(auth);
    return this.svc.stats(student.id);
  }

  @Get('settings')
  async getSettings(@Headers('authorization') auth?: string) {
    await this.authService.requireStudent(auth);
    return this.svc.getSettings();
  }

  @Patch('settings')
  async patchSettings(@Body() body: Record<string, unknown>, @Headers('authorization') auth?: string) {
    await this.authService.requireStudent(auth);
    return this.svc.updateSettings(body || {});
  }
}

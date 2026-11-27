import { Body, Controller, Delete, Get, Headers, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { AuthService } from '../auth/auth.service';
import { RequirePermissions } from '../auth/permissions.decorator';
import { QuizzesService } from './quizzes.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { BulkDeleteQuizzesDto } from './dto/bulk-delete-quizzes.dto';
import { BulkQuizFreeDto, BulkQuizStatusDto } from './dto/bulk-quiz-status.dto';

@Controller('quizzes')
export class QuizzesController {
  constructor(
    private readonly quizzesService: QuizzesService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  findAll(
    @Query('search') search?: string,
    @Query('courseId') courseId?: string,
    @Query('topicId') topicId?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
    @Query('offset') offset?: string,
    @Query('order') order?: string,
    @Query('after') after?: string,
    @Query('slim') slim?: string
  ) {
    return this.quizzesService.findAll({
      after: this.parsePositiveNumber(after),
      slim: slim === '1' || slim === 'true',
      search,
      courseId: courseId ? parseInt(courseId, 10) : undefined,
      topicId: topicId || undefined,
      status,
      order: order === 'asc' ? 'asc' : undefined,
      limit: this.parsePositiveNumber(limit),
      page: this.parsePositiveNumber(page),
      offset: this.parseNonNegativeNumber(offset),
    });
  }

  @Get('summary')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  summary(
    @Query('search') search?: string,
    @Query('courseId') courseId?: string,
    @Query('topicId') topicId?: string,
    @Query('status') status?: string,
    @Query('withFolders') withFolders?: string
  ) {
    // 10.57: first page load, no filters → folder rows + course/subject names in one reply.
    if (withFolders === '1' && !search?.trim() && !courseId && !topicId && !status) {
      return this.quizzesService.summaryWithFolders();
    }
    return this.quizzesService.summary({
      search,
      courseId: courseId ? parseInt(courseId, 10) : undefined,
      topicId: topicId || undefined,
      status,
    });
  }

  @Get('meta')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  meta(@Query('includeQuestions') includeQuestions?: string, @Query('scope') scope?: string) {
    // `scope=folders`: the Assessments list page only shows courses and subjects.
    if (scope === 'folders') return this.quizzesService.metaFolders();
    return this.quizzesService.meta({
      includeQuestions: includeQuestions === '1' || includeQuestions === 'true',
    });
  }

  @Get(':id')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.quizzesService.findOne(id);
  }

  @Get(':id/versions')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  listVersions(@Param('id', ParseIntPipe) id: number) {
    return this.quizzesService.listVersions(id);
  }

  @Post(':id/draft')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async markDraft(@Headers('authorization') authorization: string | undefined, @Param('id', ParseIntPipe) id: number) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.markDraft(id, actor);
  }

  @Post(':id/submit-review')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async submitForReview(@Headers('authorization') authorization: string | undefined, @Param('id', ParseIntPipe) id: number) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.submitForReview(id, actor);
  }

  @Post(':id/publish')
  @UseGuards(AdminGuard)
  @RequirePermissions('content.review')
  async publish(@Headers('authorization') authorization: string | undefined, @Param('id', ParseIntPipe) id: number) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.publish(id, actor);
  }

  @Post(':id/rollback/:versionNumber')
  @UseGuards(AdminGuard)
  @RequirePermissions('content.review')
  async rollback(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Param('versionNumber', ParseIntPipe) versionNumber: number,
  ) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.rollback(id, versionNumber, actor);
  }

  @Post()
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async create(@Headers('authorization') authorization: string | undefined, @Body() createQuizDto: CreateQuizDto) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.create(createQuizDto, actor);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async update(
    @Headers('authorization') authorization: string | undefined,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateQuizDto: UpdateQuizDto,
  ) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.update(id, updateQuizDto, actor);
  }

  @Post('bulk-delete/preview')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async bulkDeletePreview(@Body() dto: BulkDeleteQuizzesDto) {
    return this.quizzesService.bulkDeletePreview(dto);
  }

  @Post('bulk-delete')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async bulkDelete(@Headers('authorization') authorization: string | undefined, @Body() dto: BulkDeleteQuizzesDto) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.bulkDelete(dto, actor);
  }

  @Post('bulk-status')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async bulkSetStatus(@Headers('authorization') authorization: string | undefined, @Body() dto: BulkQuizStatusDto) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.bulkSetStatus(dto, actor);
  }

  @Post('bulk-free')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async bulkSetFree(@Headers('authorization') authorization: string | undefined, @Body() dto: BulkQuizFreeDto) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.bulkSetFree(dto, actor);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  @RequirePermissions('quizzes.manage')
  async remove(@Headers('authorization') authorization: string | undefined, @Param('id', ParseIntPipe) id: number) {
    const actor = await this.authService.requireAdmin(authorization);
    return this.quizzesService.remove(id, actor);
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

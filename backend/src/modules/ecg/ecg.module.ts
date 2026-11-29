import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { EcgController } from './ecg.controller';
import { EcgAdminController } from './ecg-admin.controller';
import { EcgService } from './ecg.service';
import { EcgLearnService } from './ecg-learn.service';
import { EcgLearnAdminController } from './ecg-learn-admin.controller';

@Module({
  imports: [AuthModule],
  controllers: [EcgController, EcgAdminController, EcgLearnAdminController],
  providers: [EcgService, EcgLearnService],
  exports: [EcgService],
})
export class EcgModule {}

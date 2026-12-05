import { Module } from '@nestjs/common';
import { LearningContentController, LearningMediaController } from './learning-content.controller';
import { LearningContentService } from './learning-content.service';

/** Database-driven learning content for every language (/api/learning). */
@Module({
  controllers: [LearningContentController, LearningMediaController],
  providers: [LearningContentService],
  exports: [LearningContentService],
})
export class LearningContentModule {}

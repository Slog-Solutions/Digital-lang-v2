import { Module } from '@nestjs/common';
import { LearningContentController, LearningMediaController } from './learning-content.controller';
import { LearningContentService } from './learning-content.service';
import { LearningCurriculumController } from './learning-curriculum.controller';
import { LearningCurriculumProgressService } from './learning-curriculum-progress.service';

/** Database-driven learning content for every language (/api/learning). */
@Module({
  controllers: [LearningContentController, LearningCurriculumController, LearningMediaController],
  providers: [LearningContentService, LearningCurriculumProgressService],
  exports: [LearningContentService, LearningCurriculumProgressService],
})
export class LearningContentModule {}

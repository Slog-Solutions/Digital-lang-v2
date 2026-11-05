import { Module } from '@nestjs/common';
import { BatchesModule } from '../batches/batches.module';
import { StationsModule } from '../stations/stations.module';
import { StudentActivityController } from './student-activity.controller';
import { StudentReportsController } from './student-reports.controller';
import { StudentReportsService } from './student-reports.service';

@Module({
  imports: [BatchesModule, StationsModule],
  controllers: [StudentReportsController, StudentActivityController],
  providers: [StudentReportsService],
})
export class StudentReportsModule {}

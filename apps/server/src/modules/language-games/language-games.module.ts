import { Module } from '@nestjs/common';
import { StationsModule } from '../stations/stations.module';
import {
  LanguageGamesController,
  LanguageGamesRuntimeController,
} from './language-games.controller';
import { LanguageGamesService } from './language-games.service';

@Module({
  imports: [StationsModule],
  controllers: [LanguageGamesRuntimeController, LanguageGamesController],
  providers: [LanguageGamesService],
  exports: [LanguageGamesService],
})
export class LanguageGamesModule {}

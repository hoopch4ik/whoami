import { Module } from '@nestjs/common';
import { GameService } from './game.service';
import { RoomModule } from 'src/room/room.module';

@Module({
  imports: [RoomModule],
  exports: [GameService],
  providers: [GameService]
})
export class GameModule {}

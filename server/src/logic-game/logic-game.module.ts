import { Module } from '@nestjs/common';
import { LogicGameService } from './logic-game.service';
import { RoomModule } from 'src/room/room.module';
import { UserModule } from 'src/user/user.module';
import { MessageModule } from 'src/message/message.module';

@Module({
  imports: [RoomModule, UserModule, MessageModule],
  exports: [LogicGameService],
  providers: [LogicGameService]
})
export class LogicGameModule {}

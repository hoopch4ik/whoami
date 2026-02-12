import { Module } from '@nestjs/common';
import { BroadcastGateway } from './broadcast.gateway';
import { BroadcastService } from './broadcast.service';
import { UserModule } from 'src/user/user.module';
import { RoomModule } from 'src/room/room.module';
import { LogicGameModule } from 'src/logic-game/logic-game.module';
import { BroadcastLogoutService } from './broadcast.logout-service';
import { MessageModule } from 'src/message/message.module';
import { GameModule } from 'src/game/game.module';

@Module({
  imports: [UserModule, RoomModule, LogicGameModule, MessageModule, GameModule],
  providers: [BroadcastGateway, BroadcastService, BroadcastLogoutService],
  exports: [BroadcastService, BroadcastLogoutService]
})
export class BroadcastModule {}

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BroadcastModule } from './broadcast/broadcast.module';
import { UserService } from './user/user.service';
import { UserModule } from './user/user.module';
import { RoomModule } from './room/room.module';
import { LogicGameModule } from './logic-game/logic-game.module';
import { MessageModule } from './message/message.module';
import { AdminModule } from './admin/admin.module';
import { GameModule } from './game/game.module';

@Module({
  imports: [BroadcastModule, UserModule, RoomModule, LogicGameModule, MessageModule, AdminModule, GameModule],
  controllers: [AppController],
  providers: [AppService, UserService],
})
export class AppModule {}

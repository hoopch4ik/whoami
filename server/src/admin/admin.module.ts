import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { RoomModule } from 'src/room/room.module';
import { UserModule } from 'src/user/user.module';
import { MessageModule } from 'src/message/message.module';

@Module({
  imports: [
    RoomModule,
    UserModule,
    MessageModule
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

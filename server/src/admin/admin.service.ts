import { Injectable } from '@nestjs/common';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { RoomService } from 'src/room/room.service';
import { MessageService } from 'src/message/message.service';
import { UserService } from 'src/user/user.service';

@Injectable()
export class AdminService {
  public constructor(
    private readonly roomService:RoomService,
    private readonly messageService:MessageService,
    private readonly userService:UserService,
  ) {}

  allData() {
    return {
      rooms: this.roomService.all(),
      users: this.userService.all()
    };
  }
}

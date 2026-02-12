import { Injectable } from '@nestjs/common';
import { IRoom, IUser } from 'src/interfaces/base.interface';
import { UserService } from 'src/user/user.service';

@Injectable()
export class RoomService {
    private rooms:Map<string, IRoom> = new Map();
    private rooms_hostUserId:Record<string, string[]> = {};


    public constructor(
        private readonly userService:UserService
    ) {}


    public createRoom(userId:string): IRoom {
        // генерируем id комнаты
        const roomId = crypto.randomUUID();
        
        const participants = new Map();
        const createdAt = new Date();
        const messages = {};
        const historyGame = {};
        participants.set(userId, userId);

        // создание комнаты
        const room:IRoom = {
            id:roomId,
            isNotWrittenWhoisId: crypto.randomUUID(),
            usersWhois: new Map(),
            hostId:userId,
            participants,
            statusGame:"waiting",
            currentGame:null,
            isWrittenWhois:false,
            historyGame,
            messages,
            createdAt
        };

        this.rooms.set(roomId, room);

        if (!this.rooms_hostUserId[userId]) this.rooms_hostUserId[userId] = [];
        this.rooms_hostUserId[userId].push(roomId);

        return room;
    }

    public get(id:string) {
        return this.rooms.get(id);
    }

    public all() {
        const rooms = Object.values(Object.fromEntries(this.rooms));

        return rooms.map(room => {
            const usersWhois = Object.fromEntries(room.usersWhois);
            
            let game: any = null;
            if (room.currentGame) {
                game = {...room.currentGame};
                const usersWhoami = Object.fromEntries(game.usersWhoami);
                game.usersWhoami = usersWhoami;
                game.usersWhois = usersWhois;
            }

            return {
                ...room,
                usersWhois,
                participants: Object.fromEntries(room.participants),
                currentGame: game
            };
        });
    }

    public getByHostUser(id:string) {
        const rooms = this.rooms_hostUserId[id] || [];

        return rooms.map(roomId => this.get(roomId)).filter(r => !!r);
    }

    public addClient(roomId:string, userId:string) {
        const room = this.get(roomId);
        if (!room) return;
        
        room.participants.set(userId, userId);
        if (room.currentGame) {
            room.currentGame.countPlayers = room.participants.size;
        }
    }

    public getClients(id:string): IUser[] {
        const room = this.get(id);
        if (!room) return [];

        return Object.values(room.participants).map(userId => this.userService.getUser(userId)).filter(p => !!p);
    }

    public getCountClients(id:string) {
        return this.get(id)?.participants.size;
    }

    public deleteClient(userId:string) {
        const rooms = this.rooms_hostUserId[userId];
        if (!rooms) return;

        rooms.forEach(roomId => {
            const room = this.get(roomId);
            if (!room) return;

            room.participants.delete(userId);
            if (room.currentGame) {
                room.currentGame.countPlayers = room.participants.size;
            }
        });
    }

    public isWhoisGuess(id:string, userId:string) {
        return !!this.get(id)?.usersWhois.has(userId);
    }

    public getWrittenWhois(id:string, userId:string) {
        return this.get(id)?.usersWhois.get(userId);
    }

}

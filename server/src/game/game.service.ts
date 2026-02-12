import { Injectable } from '@nestjs/common';
import { IGame } from 'src/interfaces/base.interface';
import { RoomService } from 'src/room/room.service';

@Injectable()
export class GameService {
    private readonly games:Map<string, IGame> = new Map();
    private readonly games_roomId:Record<string, string[]> = {};

    public constructor(
        private readonly roomService:RoomService
    ) {}

    public save(
        roomId:string,
        countPlayers:number,
        currentLeadingId:string,
        usersWhois:Map<string,string>
    ): IGame {
        const game: IGame = {
            id: crypto.randomUUID(),
            roomId: roomId,
            countPlayers,
            currentLeadingId,
            currentQuestionId:null,
            historyLeadingIds: [currentLeadingId],
            historyWhois:[],
            usersWhoami: new Map(),
            usersWhois,
            status: 'waiting',
            usersScore: {},
            freeUsers: {},
            startedAt: Date.now(),
            finishedAt: 0,
        };
        this.games.set(game.id, game);

        if (!this.games_roomId[game.roomId]) {
            this.games_roomId[game.roomId] = [];
        }
        this.games_roomId[game.roomId].push(game.id);

        return game;
    }

    public get(id:string) {
        return this.games.get(id);
    }


}

import { Injectable, Logger } from "@nestjs/common";
import { Server } from "socket.io";
import { IClient, IClientGame, IClientRoom, IGame, IMessage, IRoom, IUser, TypeAnswer, TypeUserScore } from "src/interfaces/base.interface";
import { LogicGameModule } from "src/logic-game/logic-game.module";
import { UserService } from "src/user/user.service";


@Injectable()
export class BroadcastLogoutService {
    private server:Server;
    private readonly logger: Logger = new Logger("BroadcastLogoutService");

    public constructor(
        private readonly userService: UserService
    ) {}

    public setServer(server:Server) {
        this.server = server;
    }

    // вход
    public sendAuth(client:IClient, {success, user}:{success:boolean,user:IUser|null}) {
        
    }

    // новая комната
    public sendCreatedRoom(client:IClient, room:IRoom) {
        
        
    }

    

    // игра началась
    public sendStartedGame(
        roomId:string,
        game:IGame,
    ) {
        this.server.to(roomId).emit('statusGame', {statusGame:'playing'});
        this.sendStartRound(roomId, game);
    }

    // следующий раунд
    public sendStartRound(roomId:string, game:IGame) {
    }

     // Запрос на то, чтобы игроки загадали персонажей
    public sendAllWhois(isNotWrittenWhoisId:string) {
        
    }

    // Отправить клиенту его загаданное слово
    public sendWhois(client:IClient, whois:string|null) {
        
    }

    // новый вопрос
    public sendQuestion(client:IClient, roomId:string, question:IMessage) {
        
    }

    // Попытка отгадать персонажа
    public sendWhoami(roomId:string, whoami:IMessage) {
        
    }

    // игрок отгадал своего персонажа
    public sendWhoamiGuessed(roomId:string, userId:string, whoami:string) {
        
    }

    // ответ на вопрос
    public sendAnswer(roomId:string, questionId:string, answer:TypeAnswer) {
        this.server.to(roomId).emit('answer', {questionId, answer});
    }

    // статистика
    public sendUsersScore(roomId:string, usersScore:TypeUserScore) {
        this.server.to(roomId).emit('usersScore', {usersScore});
    }



}
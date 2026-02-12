import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayInit } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { BroadcastService } from './broadcast.service';
import type { IClient } from 'src/interfaces/base.interface';
import { LogicGameService } from 'src/logic-game/logic-game.service';
import { BroadcastLogoutService } from './broadcast.logout-service';
import { JoinRoomDto } from './dto/join-room.dto';
import { StartGameDto } from './dto/start-game.dto';
import { WhoisGuessDto } from './dto/whois-guess.dto';
import { WhoamiQuestionDto } from './dto/whoami-question.dto';
import { AnswerQuestionDto } from './dto/answer-question.dto';
import { WhoamiGuessDto } from './dto/whoami-guess.dto';

@WebSocketGateway({
  namespace: 'gateway',
  cors: {
    origin: '*', // Allow all origins for simplicity, restrict in production
  },
})
export class BroadcastGateway implements OnGatewayInit {
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('BroadcastGateway');

  public constructor(
    private readonly broadcastService:BroadcastService,
    private readonly broadcastLogoutService:BroadcastLogoutService,
    private readonly logicGameService:LogicGameService,
  ) {}

  public afterInit(server: Server) {
    this.broadcastService.setServer(server);
    this.logicGameService.setServer(server);
    this.broadcastLogoutService.setServer(server);
    this.logicGameService.setBroadcastLogoutService(this.broadcastLogoutService);
  }

  // Handle client connections
  handleConnection(client: IClient, ...args: any[]) {
    // имя
    const nice_name = client.handshake.auth["nice_name"] || client.handshake.query["nice_name"];
    // id
    const id = client.handshake.auth["id"] || client.handshake.query["id"];

    // вход в приложение
    const isAuth = this.broadcastService.handleAuth(client, id, nice_name);
    if (isAuth) {
      this.logger.log(`Client connected: ${client.id}`);
    } else {
      this.logger.error(`Client not connected: ${client.id}`);
      this.broadcastService.handleDisconnect(client);
    }
  }

  // Handle client disconnections
  handleDisconnect(client: IClient) {
    this.broadcastService.handleDisconnect(client);
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // создать комнату
  @SubscribeMessage('createRoom')
  async handleCreateRoom(client: Socket) {
    return await this.broadcastService.handleCreateRoom(client);
  }

  // вход в комнату
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(client: Socket, payload:JoinRoomDto) {
    return await this.broadcastService.handleJoinRoom(client, payload);
  }

  // игру начинает хост
  @SubscribeMessage('startGame')
  handleStartGame(client: Socket, payload:StartGameDto) {
    return this.broadcastService.handleStartGame(client, payload);
  }

  // для начала игры, игроки также должны отправить загаданных персонажей
  @SubscribeMessage('whoisGuess')
  handleWhois(
    client: Socket,
    payload:WhoisGuessDto,
    ack: (response: {
      success:boolean,
      data:{
          whoisGuess:string
      }
    }) => void
  ) {
    return this.broadcastService.handleWhoisGuess(client, payload, ack);
  }

  // Задать вопрос
  @SubscribeMessage('whoamiQuestion')
  handleQuestion(client: Socket, payload:WhoamiQuestionDto) {
    return this.broadcastService.handleWhoamiQuestion(client, payload);
  }

  // Ответ на загаданное слово
  @SubscribeMessage('answerQuestion')
  handleAnswerQuestion(client: Socket, payload:AnswerQuestionDto) {
    return this.broadcastService.handleAnswerQuestion(client, payload);
  }

  // Попытка отгадать своего персонажа
  @SubscribeMessage('whoamiGuess')
  handleWhoamiGuess(client: Socket, payload:WhoamiGuessDto) {
    return this.broadcastService.handleWhoamiGuess(client, payload);
  }

}

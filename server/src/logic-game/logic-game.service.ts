// logic-game.service.ts
import { Injectable } from '@nestjs/common';
import { IClient, IGame, IRoom, IUser, IUserScore, TypeAnswer, TypeStatusGame } from 'src/interfaces/base.interface';
import { UserService } from 'src/user/user.service';
import { Server } from 'socket.io';
import { BroadcastLogoutService } from 'src/broadcast/broadcast.logout-service';
import { RoomService } from 'src/room/room.service';
import { MessageService } from 'src/message/message.service';

@Injectable()
export class LogicGameService {
  private readonly words = [
    "алкоголик",
    "президент",
    "студент",
    "разработчик",
    "велосипед",
    "огурец",
    "дождь",
    "кот"
  ];
  private server: Server;
  private broadcastLogoutService: BroadcastLogoutService;

  public constructor(
    private readonly userService: UserService,
    private readonly roomService: RoomService,
    private readonly messageService: MessageService
  ) {}

  public setServer(server: Server) {
    this.server = server;
  }

  public setBroadcastLogoutService(broadcastLogoutService:BroadcastLogoutService) {
    this.broadcastLogoutService = broadcastLogoutService
  }


  // начать игру
  public startGame(client: IClient, room: IRoom) {
    
  }

  // принять загаданного персонажа от клиента
  public handleWhois(client:IClient, room:IRoom, whois:string) {
    if (room.usersWhois.has(client.data.user.id)) return;

    // записать загаданного персонажа
    room.usersWhois.set(client.data.user.id, whois);
    // удаляем пользователя из комнаты незагадавших персонажей
    client.leave(room.isNotWrittenWhoisId);
    // отправляем клиенту его слово
    this.broadcastLogoutService.sendWhois(client, whois);

    this.handleWhoisWritten(room);
  }

  // обработка вопроса
  public handleQuestion(client:IClient, game:IGame, question:string) {
    
  }

  // Обработка отгадки своего персонажа
  public handleWhoami(client:IClient, game:IGame, whoami:string) {
    
  }

  // Обработка следующего круга/раунда
  public nextRound(game:IGame, questionId:string, answer:TypeAnswer) {
    // получить кол-во ответов на вопрос
    const countAnswered = this.messageService.getCountAnswered(questionId);

    // кол-во игроков
    const countPlayers = game.countPlayers;

    // сравнить кол-во ответов с кол-вом игроков в комнате/игре
    if (countAnswered >= countPlayers) { // все клиенты ответили на вопрос
      // выбрать следующего ведущего
      this.selectNextLeading(game.roomId, game);
    }
  }

  // выбрать клиентам персонажа
  public selectWhoamiUsers(game:IGame) {
    const {usersWhois} = game;
    const arrayUsersWhois = Object.fromEntries(usersWhois);
    const keys = Object.keys(arrayUsersWhois);
    const values = Object.values(arrayUsersWhois);
    
    if (keys.length <= 1) {
      return { ...usersWhois };
    }
    
    // Создаём деранжемент гарантированно
    const shuffled = [...values];
    
    // Сдвигаем все значения на 1 вправо (циклический сдвиг)
    const last = shuffled.pop()!;
    shuffled.unshift(last);
    
    // Проверяем, что получился деранжемент
    // Если нет (возможно при 2 элементах), меняем местами
    if (shuffled[0] === values[0] || shuffled[1] === values[1]) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    
    // Создаём объект
    const result: Record<string, string> = {};
    keys.forEach((key, idx) => {
      result[key] = shuffled[idx];
    });
    
    game.usersWhoami = new Map(Object.entries(result));
  }

  // проверка, что все игроки загадали слово
  public handleWhoisWritten(room:IRoom) {
    const countPlayers = this.roomService.getCountClients(room.id) || 0;
    if (room.usersWhois.size < countPlayers) return;

    room.isWrittenWhois = true;
  }

  // получить разность двух список
  private getNotUsedElements<A = any>(arr1:A[], arr2:A[]): A[] {
    return [
      ...arr1.filter(x => !arr2.includes(x)),
      ...arr2.filter(x => !arr1.includes(x))
    ];
  }

  // выбор следующего
  public selectNextLeading(roomId:string, game: IGame) {
    const room = this.roomService.get(roomId);
    if (!room) return;

    const freeClients = Object.values(game.freeUsers);
    const allClients = Object.values(Object.fromEntries(room.participants));

    const clients = this.getNotUsedElements(allClients, freeClients);

    if (game.historyLeadingIds.length >= clients.length) {
      game.historyLeadingIds = [];
    }
    const notLeadingClients = this.getNotUsedElements<string>(clients, game.historyLeadingIds);

    let nextLeadingId: string;
    if (notLeadingClients.length > 0) {
      nextLeadingId = notLeadingClients[0];
    } else {
      game.historyLeadingIds = [];
      nextLeadingId = clients[0];
    }

    game.historyLeadingIds.push(nextLeadingId);
    game.currentLeadingId = nextLeadingId;
  }


  private getScoredUser(game: IGame): { user: IUser; scoreData: IUserScore } | null {
    let bestUser: IUser | null = null;
    let maxScore = -1;
    const userScores = Object.entries(game.usersScore);

    for (const [userId, score] of userScores) {
      if (score.count > maxScore) {
        maxScore = score.count;
        const user = this.userService.getUser(userId);
        if (user) bestUser = user;
      }
    }

    return bestUser ? { user: bestUser, scoreData: { count: maxScore } } : null;
  }



  private verifyWords(userInput: string, word: string) {
    if (!userInput) return false;
    return userInput.trim().toLowerCase() === word.toLowerCase();
  }
}
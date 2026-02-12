import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Server } from 'socket.io';
import { IClient, IClientGame, IClientMessage, IGame, IMessage, IRoom, IUser, TypeAnswer } from 'src/interfaces/base.interface';
import { LogicGameService } from 'src/logic-game/logic-game.service';
import { RoomService } from 'src/room/room.service';
import { UserService } from 'src/user/user.service';
import { MessageService } from 'src/message/message.service';
import { JoinRoomDto } from './dto/join-room.dto';
import { WhoisGuessDto } from './dto/whois-guess.dto';
import { StartGameDto } from './dto/start-game.dto';
import { WhoamiQuestionDto } from './dto/whoami-question.dto';
import { AnswerQuestionDto } from './dto/answer-question.dto';
import { GameLeadingError } from 'src/exceptions/GameLeadingError';
import { GameIsPlayingError } from 'src/exceptions/GameIsPlayingError';
import { GameNotAllWhoisGuessError } from 'src/exceptions/GameNotAllWhoisGuessError';
import { RoomCountPlayersError } from 'src/exceptions/RoomCountPlayersError';
import { GameService } from 'src/game/game.service';
import { GameIsNotPlayingError } from 'src/exceptions/GameIsNotPlayingError';
import { MessageNotFoundError } from 'src/exceptions/MessageNotFoundError';
import { AnswerOnQuestionIsMyError } from 'src/exceptions/AnswerOnQuestionIsMyError';
import { QuestionIsAnsweredClientError } from 'src/exceptions/QuestionIsAnsweredClientError';
import { WhoamiGuessDto } from './dto/whoami-guess.dto';
import { WhoamiNotGuessClientError } from 'src/exceptions/WhoamiNotGuessClientError';
import { WhoisIsGuessError } from 'src/exceptions/WhoisIsGuessError';
import { WhoisGuessUniqError } from 'src/exceptions/WhoisGuessUniqError';
import { ClientSocketNotFoundError } from 'src/exceptions/ClientSocketNotFoundError';

@Injectable()
export class BroadcastService {
    private server:Server;
    private readonly logger: Logger = new Logger("BroadcastService");

    public constructor(
        private readonly userService: UserService,
        private readonly roomService: RoomService,
        private readonly logicGameService: LogicGameService,
        private readonly gameService: GameService,
        private readonly messageService: MessageService,
    ) {}

    public setServer(server: Server) {
        this.server = server;
    }

    // вход, если есть id, то пользователь просит авторизировать его, иначе создание по имени
    public handleAuth(client: IClient, id:string|null=null, nice_name:string|null=null) {

        const isLogin = !!id;
        let user:IUser|null;

        if (!isLogin) {
            if (!nice_name) return false;
            if (nice_name.length < 3) return false;

            user = this.userService.saveUser({nice_name});
        } else {
            user = this.userService.getUser(id);
            if (!user) {
                // отправляет ответ
                client.emit('auth', {
                    success:false,
                    user:null
                });
                return false;
            };
        }

        // инициализация данных сокета
        client.data.user = user;
        // сохранем пользовательский socket.id по его id
        this.userService.setSocketUser(client.data.user.id, client.id);
        // отправляет ответ
        client.emit('auth', {
            success:true,
            user
        });

        return true;
    }

    public handleDisconnect(client:IClient) {
        // если есть пользователь
        if (client.data['user']) {
            // то удаляем пользователя с сохранённым socket.id (опционально)
            this.userService.deleteSocketUser(client.data.user.id);
            this.roomService.deleteClient(client.data.user.id);
        }
        // отключаем пользователя явно
        client.disconnect();
    }


    // создание комнаты
    public async handleCreateRoom(client:IClient) {
        // создаём комнату
        const createdRoom = this.roomService.createRoom(client.data.user.id);
        this.logger.log(`Created room ${createdRoom.id}`);

        // Присоединяем к комнате
        await client.join(createdRoom.id);
        // привязать клиента к id комнаты, в которой состоят все загадавшие персонажей игроки
        await client.join(createdRoom.isNotWrittenWhoisId);

        
        const clientRoom = this.getClientRoom(createdRoom);
        // инфо о комнате
        client.emit('roomInfo', {room:clientRoom});
        // id созданной комнаты всем
        this.server.emit('createdRoom', {roomId:createdRoom.id});
    }
    
    // вход в комнату
    public async handleJoinRoom(client:IClient, payload:JoinRoomDto) {
        const {roomId} = payload;
        const room = this.getRoom(roomId);
        
        // привязать клиента к id комнате
        await client.join(room.id);
        this.logger.log(`Client joined room "${room.id}"`);

        // добавить клиента в комнату
        this.roomService.addClient(room.id, client.data.user.id);

        // проверить, загадал ли игрок персонажа
        const whoisGuess = room.usersWhois.get(client.data.user.id) || null;
        if (!whoisGuess) {
            // привязать клиента к id комнаты, в которой состоят все незагадавшие персонажей игроки
            await client.join(room.isNotWrittenWhoisId);
        }

        // отправить клиенту загаданное слово или null объект
        client.emit('whoisGuess', {whoisGuess});

        const clientRoom = this.getClientRoom(room);
        
        // инфо о комнате
        client.emit('roomInfo', {room:clientRoom});

        // список участников
        const players:Record<string, IUser> = {};
        room.participants.forEach(playerId => {
            const user = this.userService.getUser(playerId);
            if (user) {
                players[playerId] = user;
            }
        });
        client.emit('roomPlayers', {players});

        // история сообщений
        const messages:Record<string, IClientMessage> = {};
        this.messageService.getByRoom(room.id).forEach(mess => (messages[mess.id] = this.messageService.getSerialize(mess.id)));
        client.emit('messages', {messages});

        // если идёт игра
        if (room.currentGame) {
            const game = room.currentGame;
            const clientGame = this.getClientGame(game);
            // инфо об игре
            client.emit('gameInfo', {game:clientGame});

            // если игра активна
            if (game.status == 'playing') {
                const currentLeadingId = game.currentLeadingId;
                client.emit('currentLeadingId', {currentLeadingId});

                // перебираем игроков с уже загаданными персонажами
                game.usersWhoami.forEach((_, userId) => {
                    // создаем новый объект на основе существующего, чтобы не изменять исходный
                    const whoAreYou = new Map(game.usersWhoami);

                    // удаляем из этого объекта текущего игрока по userId
                    // (чтобы он не знал загаданного ему персонажа)
                    whoAreYou.delete(userId);

                    // получить socket по id пользователя
                    const socketUser = this.userService.getSocketUser(userId);
                    
                    if (!socketUser) throw new ClientSocketNotFoundError();

                    // инфо загаданных персонажей по id игрокам, кроме текущего
                    this.server.to(socketUser).emit('whoAreYou', {whoAreYou:Object.fromEntries(whoAreYou)});
                });

                // если есть актуальный вопрос
                if (game.currentQuestionId) {
                    const question = this.messageService.get(game.currentQuestionId);
                    if (!question) throw new MessageNotFoundError();

                    // проверить, что клиент сам не отвечает на свой вопрос
                    if (question.senderId != client.data.user.id) {
                        // если пользователь не ответил на вопрос
                        if (!question.answered.has(client.data.user.id)) {
                            client.emit('answerQuestion', {questionId:question.id});
                        }
                    }
                }
            }
        }

        // новый участник
        client.to(room.id).emit('joinRoom', {user: client.data.user});
    }

    // игрок загадывает персонажа
    public handleWhoisGuess(
        client: IClient,
        payload:WhoisGuessDto,
        ack: (data:{
            success:boolean,
            data:{
                whoisGuess:string
            }
        }) => void
    ) {
        let { roomId, text } = payload;
        const room = this.getRoom(roomId);
        text = text.toLowerCase();

        // проверить, что пользователь уже загадал персонажа
        if (room.usersWhois.has(client.data.user.id)) throw new WhoisIsGuessError();

        const whoisGuessList = Object.values(Object.fromEntries(room.usersWhois));
        // проверить персонажей на уникальность
        const isUniq = whoisGuessList.every(whoisGuess => whoisGuess.toLowerCase() != text);
        if (!isUniq) throw new WhoisGuessUniqError();

        // записать загаданного персонажа
        room.usersWhois.set(client.data.user.id, text);

        // удаляем пользователя из комнаты незагадавших персонажей
        client.leave(room.isNotWrittenWhoisId);

        // проверка, все ли загадали персонажей
        this.logicGameService.handleWhoisWritten(room);
        
        // возвращаем ack
        ack({
            success:true,
            data:{
                whoisGuess:text
            }
        });
    }

    // начать игру
    public handleStartGame(client:IClient, payload:StartGameDto) {
        const {roomId} = payload;
        const room = this.getRoom(roomId);

        // проверка на то, что запускает хост (создатель комнаты)
        if (room.hostId != client.data.user.id) throw new GameLeadingError();

        // проверка, что игра уже запущена
        if (room.statusGame == 'playing') throw new GameIsPlayingError();

        // проверка на то, что все загадали персонажа
        if (!room.isWrittenWhois) {
            // отправить запрос на загадывание персонажа
            this.server.to(room.isNotWrittenWhoisId).emit('whoisGuess');

            throw new GameNotAllWhoisGuessError();
        }

        // если меньше двух участников, то нельзя начинать игру
        if (room.participants.size < 2) throw new RoomCountPlayersError();

        // id ведущего пользователя
        const currentLeadingId = client.data.user.id;

        // создаем игру
        const game = this.gameService.save(
            room.id,
            room.participants.size,
            currentLeadingId,
            room.usersWhois
        );

        // меняем статус
        game.status = 'playing';
        room.statusGame = 'playing';

        // присваиваем текущую игру комнате
        room.currentGame = game;

        // распределяем персонажей по игрокам
        this.logicGameService.selectWhoamiUsers(game);

        
        const clientGame = this.getClientGame(game);

        // инфо иб игре
        this.server.to(roomId).emit('gameInfo', {game:clientGame});

        // перебираем игроков с уже загаданными персонажами
        game.usersWhoami.forEach((_, userId) => {
            // создаем новый объект на основе существующего, чтобы не изменять исходный
            const whoAreYou = new Map(game.usersWhoami);

            // удаляем из этого объекта текущего игрока по userId
            // (чтобы он не знал загаданного ему персонажа)
            whoAreYou.delete(userId);

            // получить socket по id пользователя
            const socketUser = this.userService.getSocketUser(userId);
            
            if (!socketUser) throw new ClientSocketNotFoundError();

            // инфо загаданных персонажей по id игрокам, кроме текущего
            this.server.to(socketUser).emit('whoAreYou', {whoAreYou:Object.fromEntries(whoAreYou)});
        });

        // текущий ведущий игрок
        this.server.to(roomId).emit('currentLeadingId', {currentLeadingId:game.currentLeadingId});
    }

    
    // игрок задаёт вопрос
    public handleWhoamiQuestion(client: IClient, payload:WhoamiQuestionDto) {
        const { roomId, text } = payload;
        const game = this.getCurrentGame(roomId);

        // проверить статус игры
        if (game.status != 'playing') throw new GameIsNotPlayingError();
        // проверить текущего ведущего игрока
        if (game.currentLeadingId != client.data.user.id) throw new GameLeadingError();

        // сохранить вопрос
        const message = this.messageService.save(game.roomId, game.id, client.data.user.id, text, 'question');
        
        // сохранить актуальный id вопроса
        game.currentQuestionId = message.id;

        // отправить сообщение
        this.server.to(roomId).emit('message', {message:this.messageService.getSerialize(message.id)});
    }

    // обработка ответа на вопрос
    public handleAnswerQuestion(client:IClient, payload:AnswerQuestionDto) {
        const {roomId, questionId, text} = payload;
        const game = this.getCurrentGame(roomId);

        // проверить что вопрос существует
        const question = this.messageService.get(questionId);
        if (!question) {
            throw new MessageNotFoundError();
        }

        // проверить, что клиент сам не отвечает на свой вопрос
        if (question.senderId == client.data.user.id) {
            throw new AnswerOnQuestionIsMyError();
        }

        // проверить, что клиент уже отвечал
        if (question.answered.has(client.data.user.id)) {
            throw new QuestionIsAnsweredClientError();
        }

        // text гарантировано будет с таким типом, так как используется @Match в DTO
        const answer = text as TypeAnswer;
        
        // сохранить ответ
        const message = this.messageService.saveAnswer(questionId, client.data.user.id, answer);

        // разослать обновлённое сообщение с таким же id
        this.server.to(game.roomId).emit("message", {message:this.messageService.getSerialize(message.id)});

        // если последний игрок ответил
        if (this.messageService.getCountAnswered(questionId) >= game.countPlayers - 1) { // все клиенты ответили на вопрос
            
            // выбрать следующего ведущего
            this.logicGameService.selectNextLeading(game.roomId, game);
            const currentLeadingId = game.currentLeadingId;

            // отправить нового ведущего
            this.server.to(game.roomId).emit("currentLeadingId", {currentLeadingId});
        }
    }
    
    // игрок пытается отгадать своего персонажа
    public handleWhoamiGuess(client: IClient, payload:WhoamiGuessDto) {
        const { roomId, text } = payload;
        const game = this.getCurrentGame(roomId);

        // проверить статус игры
        if (game.status != 'playing') throw new GameIsNotPlayingError();
        // проверить текущего ведущего игрока
        if (game.currentLeadingId != client.data.user.id) throw new GameLeadingError();

        // сохранить сообщение
        const message = this.messageService.save(game.roomId, game.id, client.data.user.id, text, "whoami");
        
        // отгадал ли игрок загаданного персонажа
        const whoamiSecret = game.usersWhoami.get(client.data.user.id);
        if (!whoamiSecret) {
            // если вылезает эта ошибка, то проблема в распределении
            // загаданных персонажей между игроками
            throw new WhoamiNotGuessClientError();
        }

        const isWhoamiGuessed = whoamiSecret.toLowerCase() == text.toLowerCase();

        if (isWhoamiGuessed) { // если отгадал

            // сохранить отгадавшего
            game.freeUsers[client.data.user.id] = client.data.user.id;

            // отправить всем что отгадал
            this.server.to(roomId).emit('whoamiGuessed', {userId:client.data.user.id, whoamiGuessed:whoamiSecret});

            // если кол-во игроков в общем совпадает с кол-вом отгадавших игроков,
            // то все игроки отгадали своих персонажей, закончить игру
            if (Object.keys(game.freeUsers).length >= game.countPlayers) {
                // финиш

                game.status = "finished";
                game.currentQuestionId = null;
                game.finishedAt = Date.now();

                this.server.to(game.roomId).emit('gameInfo', {game:this.getClientGame(game)});
                // this.server.to(game.roomId).emit('finishedGame', {game:this.getClientGame(game)});

                return;
            }
        }

        // отправить всем само сообщение
        this.server.to(roomId).emit('message', {message});

        // выбрать следующего ведущего
        this.logicGameService.selectNextLeading(game.roomId, game);
        const currentLeadingId = game.currentLeadingId;

        // отправить нового ведущего
        this.server.to(game.roomId).emit("currentLeadingId", {currentLeadingId});
    }




    private getRoom(id:string): IRoom {
        const room = this.roomService.get(id);
        if (!room) throw new NotFoundException("Комнаты не существует!");
        return room
    }

    private getCurrentGame(roomId:string):IGame {
        const game = this.roomService.get(roomId)?.currentGame;
        if (!game) throw new NotFoundException("Текущий игры в комнате нет!");
        return game
    }

    private getClientRoom(room:IRoom) {
        return {
            id:room.id,
            hostId:room.hostId,
            isWrittenWhois:room.isWrittenWhois,
            statusGame:room.statusGame,
            createdAt:room.createdAt
        };
    }

    private getClientGame(game:IGame): IClientGame {
        return {
            id:game.id,
            currentLeadingId:game.currentLeadingId,
            currentQuestionId:game.currentQuestionId,
            countPlayers:game.countPlayers,
            roomId:game.roomId,
            status:game.status,
            freeUsers:game.freeUsers,
            startedAt:game.startedAt,
            finishedAt:game.finishedAt
        }
    }

}

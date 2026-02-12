import '/public/assets/styles/main.css';
import { CustomRoutes } from '@routes';
import { socketService } from '@services/SocketService';
import { authActions } from '@store/slices/authSlice';
import type { IClientGame, IClientMessage, IClientRoom, IMessage, IUser } from '@interfaces/base.interface';
import { roomActions } from '@store/slices/roomSlice';
import { gameActions } from '@store/slices/gameSlice';
import { toast, Toaster } from 'sonner';
import { IInitialService } from '@services/InitialService';
import { store } from '@store';
import { useEffect } from 'react';
import { TriggerService } from '@services/TriggerService';



function subscribers() {
  const dispatch = store.dispatch;
  const triggerService = new TriggerService();

  // === СОБЫТИЯ, КОТОРЫЕ ЕСТЬ НА СЕРВЕРЕ ===

  // слушатель события авторизации
  const unsubAuth = socketService.subscribeMessage("auth", (data: { success: boolean, user: IUser }) => {
    if (!data.success) {
      socketService.disconnect();
      dispatch(authActions.resetAuth());
    } else {
      dispatch(authActions.setAuth(data.user));
    }
  });

  // информация о комнате
  const unsubRoomInfo = socketService.subscribeMessage('roomInfo', ({ room }: { room: IClientRoom }) => {
    dispatch(roomActions.setRoom(room));
  });

  // новая комната создана
  const unsubCreatedRoom = socketService.subscribeMessage('createdRoom', ({ roomId }: { roomId: string }) => {
    console.log("Новая комната: ", roomId);
  });

  // список участников комнаты
  const unsubRoomPlayers = socketService.subscribeMessage('roomPlayers', ({ players }: { players: Record<string, IUser> }) => {
    dispatch(roomActions.setParticipants(players));
  });

  // история сообщений в комнате
  const unsubRoomMessages = socketService.subscribeMessage('messages', ({ messages }: { messages: Record<string, IClientMessage> }) => {
    // Обработать историю сообщений
    dispatch(gameActions.setMessages(messages));
  });

  // новое сообщение (вопрос/ответ/попытка отгадать)
  const unsubMessage = socketService.subscribeMessage('message', ({ message }: { message: IClientMessage }) => {
    dispatch(gameActions.setMessage(message));
    
    // Если это вопрос - активировать триггер для ответа
    if (message.type === 'question') {
      const user = store.getState().constant.auth.user;
      if (user) {
        if (message.senderId != user.id) {
          if (!message.answered[user.id]) {
            dispatch(gameActions.setCurrentQuestionId(message.id));
            triggerService.active('answerQuestion');
          }
        }

      }
    }
  });

  // новое сообщение (вопрос/ответ/попытка отгадать)
const unsubAnswerOnQuestion = socketService.subscribeMessage('answerQuestion', ({ questionId }: { questionId: string }) => {
    dispatch(gameActions.setCurrentQuestionId(questionId));
    triggerService.active('answerQuestion');
  });

  // информация об игре
  const unsubGameInfo = socketService.subscribeMessage('gameInfo', (data: { game: IClientGame }) => {
      dispatch(gameActions.setGame(data.game));
      if (data.game.status == 'finished') {
        triggerService.active("finishedGame");
      }
  });

  // новый участник присоединился
  const unsubJoinRoom = socketService.subscribeMessage('joinRoom', ({ user }: { user: IUser }) => {
    dispatch(roomActions.addParticipant(user));
  });

  // запрос на загадывание персонажа
  const unsubWhoisGuess = socketService.subscribeMessage('whoisGuess', ({whoisGuess}:{whoisGuess:string|null}) => {
    if (!whoisGuess) {
      // Активировать модальное окно для загадывания персонажа
      triggerService.active('whoisGuess');
    }

    dispatch(gameActions.setWrittenWhois(whoisGuess));
  });

  // загаданные персонажи других игроков
  const unsubWhoAreYou = socketService.subscribeMessage('whoAreYou', ({ whoAreYou }: { whoAreYou: Record<string, string> }) => {
    // whoAreYou - это Map, но приходит как объект
    dispatch(gameActions.setUsersWhoami(whoAreYou));
  });

  // текущий ведущий игрок
  const unsubCurrentLeadingId = socketService.subscribeMessage('currentLeadingId', ({ currentLeadingId }: { currentLeadingId: string }) => {
    dispatch(gameActions.setCurrentLeadingId(currentLeadingId));
  });

  // игрок отгадал персонажа
  const unsubWhoamiGuessed = socketService.subscribeMessage('whoamiGuessed', ({ userId, whoamiGuessed }: { userId: string, whoamiGuessed: string }) => {
    // Отправляем сообщение об отгадывании
    dispatch(gameActions.setWhoamiGuessed({ whoamiGuessed }));
    
    // Если это текущий пользователь
    if (store.getState().constant.auth.user?.id === userId) {
      toast.success(`Вы отгадали персонажа: ${whoamiGuessed}`);
    } else {
      toast.info(`Игрок отгадал персонажа`);
    }
  });

  // игра завершена
  const unsubFinishedGame = socketService.subscribeMessage('finishedGame', ({ game }: { game: IClientGame }) => {
    dispatch(gameActions.setGame(game));
    toast.success('Игра завершена! Все игроки отгадали своих персонажей!');
  });

  // подключение к серверу
  socketService.connect({
    nice_name: store.getState().constant.auth.user?.nice_name,
    id: store.getState().constant.auth.user?.id
  });

  return () => {
    unsubAuth();
    unsubRoomInfo();
    unsubCreatedRoom();
    unsubRoomPlayers();
    unsubRoomMessages();
    unsubMessage();
    unsubAnswerOnQuestion();
    unsubGameInfo();
    unsubJoinRoom();
    unsubWhoisGuess();
    unsubWhoAreYou();
    unsubCurrentLeadingId();
    unsubWhoamiGuessed();
    unsubFinishedGame();
  };
}

IInitialService.addInitial(subscribers);

function App() {

  useEffect(() => {
    IInitialService.initial();
  }, []);

  return (
    <>
      <Toaster richColors position='top-right' />
      <CustomRoutes/>
    </>
  )
}

export default App

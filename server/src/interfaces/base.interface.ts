import { Socket } from 'socket.io';

export type TypeStatusGame = 'waiting' | 'playing' | 'finished';

export interface IClient extends Socket {
    data:{
        user:IUser;
    }
}

export interface IUser {
    id:string;
    nice_name:string;
}

export interface IRoom {
    id: string;
    // id комнаты в которой состоят не загадавшие персонажей игроки
    isNotWrittenWhoisId:string;
    usersWhois:Map<string, string>;
    hostId: string;
    participants: Map<string, string>;
    statusGame: TypeStatusGame;
    currentGame:IGame|null;
    isWrittenWhois:boolean;
    historyGame:Record<string, IGame>;
    messages:Record<string, IMessage>;
    createdAt: Date;
}

export interface IClientRoom extends Omit<IRoom, 'isNotWrittenWhoisId'|'usersWhois'|'participants'|'historyGame'|'currentGame'|'messages'> {}
export type TypeAnswer = 'yes'|'no'|'middle';

export interface IMessage {
    id:string;
    type:TypeMessage;
    answered: Map<string, TypeAnswer>;
    text:string;
    gameId:string
    roomId:string;
    senderId:string;
    createdAt:number;
}

export interface IClientMessage {
    id:string;
    type:TypeMessage;
    answered: Record<string, TypeAnswer>;
    text:string;
    gameId:string
    roomId:string;
    senderId:string;
    createdAt:number;
}

export type TypeUserScore = Record<string, IUserScore>;

export interface IGame {
    id:string;
    roomId:string;
    countPlayers:number;
    currentLeadingId:string;
    currentQuestionId:string|null;
    historyLeadingIds:string[];
    historyWhois:string[];
    usersWhois:Map<string, string>;
    usersWhoami:Map<string, string>;
    status:TypeStatusGame;
    usersScore:TypeUserScore;
    freeUsers:Record<string,string>;
    startedAt:number;
    finishedAt:number;
}

export interface IClientGame extends Omit<
    IGame,
    'historyLeadingIds'|
    'historyWhois'|
    'usersWhois'|
    'usersWhoami'|
    'usersScore'|
    'winner'> {}

export interface IUserScore {
    count:number;
}


export interface IUserInput extends Omit<IUser, "id"> {}


export type TypeMessage = 'question'|'whoami';
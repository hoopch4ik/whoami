import type { IClientGame, IClientMessage, IClientRoom, IMessage, IUser, TypeMessage, TypeStatusGame, TypeUsersScore } from "./base.interface";

export interface IInitialState {
    constant: {
        auth:IAuthReducer;
    };
    temp: {
        room:IRoomReducer;
        game:IGameReducer;
    }
}

export interface IAuthReducer {
    isAuth:boolean;
    user:IUser|null;
}

export interface IGameReducer {
    game:IClientGame|null;
    status:TypeStatusGame;
    usersScore:TypeUsersScore;
    currentQuestionId:string|null;
    messages:Record<string, IClientMessage>;
    currentLeadingId:string|null;
    usersWhoami:Record<string, string>;
    isFreeGame:boolean;
    hiddenWord:string|null;
    lastMessage: {
        id:string;
        type:TypeMessage;
    }|null;
    writtenWhois:string|null;
}

export interface IRoomReducer {
    room:IClientRoom|null;
    writtenWhois:string|null;
    participants:Record<string, IUser>;
}
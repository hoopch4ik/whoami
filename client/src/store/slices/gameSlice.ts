import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { IGameReducer } from '@interfaces/store.interface';
import type { IClientGame, IClientMessage, TypeStatusGame, TypeUsersScore } from '@interfaces/base.interface';


const initialState:IGameReducer = {
  game: null,
  status:'waiting',
  messages: {},
  usersScore:{},
  currentLeadingId:null,
  currentQuestionId: null,
  usersWhoami:{},
  isFreeGame:false,
  hiddenWord:null,
  lastMessage: null,
  writtenWhois:null
};


const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setGame(state, action:PayloadAction<IClientGame>) {
        state.game = action.payload;
    },

    setMessage(state, action:PayloadAction<IClientMessage>) {
      state.messages[action.payload.id] = action.payload;

      state.lastMessage = {
        id:action.payload.id,
        type:action.payload.type,
      };
    },

    setMessages(state, action:PayloadAction<Record<string, IClientMessage>>) {
      state.messages = {
        ...state.messages,
        ...action.payload
      };
    },

    setStatusGame(state, action:PayloadAction<TypeStatusGame>) {
      if (state.game) {
        state.game.status = action.payload
      }

      state.status = action.payload;
    },

    setUsersScore(state, action:PayloadAction<TypeUsersScore>) {
      state.usersScore = action.payload;
    },

    setCurrentLeadingId(state, action:PayloadAction<string|null>) {
      state.currentLeadingId = action.payload;
    },

    setUsersWhoami(state, action:PayloadAction<Record<string,string>>) {
      state.usersWhoami = {
        ...state.usersWhoami,
        ...action.payload
      };
    },

    setWhoamiGuessed(state, action:PayloadAction<{whoamiGuessed:string}>) {
      state.isFreeGame = true;
      state.hiddenWord = action.payload.whoamiGuessed;
    },

    setCurrentQuestionId(state, action:PayloadAction<string|null>) {
      state.currentQuestionId = action.payload;
    },

    setWrittenWhois(state, action:PayloadAction<string|null>) {
      state.writtenWhois = action.payload;
    },


    resetGame(state) {
        state.game = null;
        state.status = 'waiting';
        state.usersScore = {};
        state.messages = {};
        state.currentLeadingId = null;
        state.currentQuestionId = null;
        state.usersWhoami = {};
        state.isFreeGame = false;
        state.hiddenWord = null;
        state.writtenWhois = null;
    }
  },
});

export const gameActions = gameSlice.actions;
export const gameReducer = gameSlice.reducer;
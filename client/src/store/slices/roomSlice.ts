import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { IRoomReducer } from '@interfaces/store.interface';
import type { IClientRoom, IUser } from '@interfaces/base.interface';

const initialState:IRoomReducer = {
  room: null,
  writtenWhois: null,
  participants: {}
};


const roomSlice = createSlice({
  name: 'room',
  initialState,
  reducers: {
    setRoom(state, action:PayloadAction<IClientRoom>) {
        state.room = action.payload;
    },

    setWrittenWhois(state, action:PayloadAction<string|null>) {
        state.writtenWhois = action.payload;
    },

    setParticipants(state, action:PayloadAction<Record<string, IUser>>) {
        state.participants = action.payload;
    },

    addParticipant(state, action:PayloadAction<IUser>) {
        state.participants[action.payload.id] = action.payload;
    },

    deleteParticipant(state, action:PayloadAction<{userId:string}>) {
        delete state.participants[action.payload.userId];
    },

    resetRoom(state) {
        state.room = null;
        state.writtenWhois = null;
        state.participants = {};
    }
  },
});

export const roomActions = roomSlice.actions;
export const roomReducer = roomSlice.reducer;
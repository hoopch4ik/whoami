import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { IAuthReducer } from '@interfaces/store.interface';
import type { IUser } from '@interfaces/base.interface';

const initialState:IAuthReducer = {
  isAuth: false,
  user:null
};


const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action:PayloadAction<IUser>) => {
      state.isAuth = true;
      state.user = action.payload;
    },

    resetAuth: (state) => {
      state.isAuth = false;
      state.user = null;
    }
  },
});

export const authActions = authSlice.actions;
export const authReducer = authSlice.reducer;
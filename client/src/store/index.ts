// src/app/store.js
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist-indexeddb-storage"; // defaults to localStorage for web

import { authReducer } from "./slices/authSlice";
import { gameReducer } from "./slices/gameSlice";
import { roomReducer } from "./slices/roomSlice";

// для IndexedDB
const constantReducer = combineReducers({
  auth: authReducer
});
// Не требует постоянного хранения
const tempReducer = combineReducers({
  game: gameReducer,
  room: roomReducer
});

const constantPersistConfig = {
  key: "constant",
  storage: storage("whoami"),
};
const persistedConstantReducer = persistReducer(constantPersistConfig, constantReducer);


export const store = configureStore({
  reducer: {
    constant: persistedConstantReducer,
    temp: tempReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  // Optionally, you can add middleware here.
  // configureStore automatically includes Redux Thunk and other common middleware.
  // middleware: (getDefaultMiddleware) =>
  //   getDefaultMiddleware({
  //     serializableCheck: {
  //       // Ignore these action types if they contain non-serializable values
  //       ignoredActions: ['your/action/type'],
  //     },
  //   }),
  // devTools: process.env.NODE_ENV !== 'production', // Enable Redux DevTools in development
});
export const persistor = persistStore(store);

import { configureStore } from "@reduxjs/toolkit";
import boardsSlice from "./boardsSlice";
import authSlice from './authSlice';

const store = configureStore({
  reducer: {
    boards: boardsSlice,
    auth: authSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST"],
      },
    }),
});

export default store;
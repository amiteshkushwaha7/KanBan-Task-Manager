import { configureStore } from "@reduxjs/toolkit";
import boardSlice from '../features/board/boardSlice';
import authSlice from '../features/auth/authSlice';

const store = configureStore({
  reducer: {
    boards: boardSlice,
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
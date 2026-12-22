import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/app/authSlice.ts';
import creatingViewsReducer from '@/app/creatingViewsSlice.ts';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    creatingViews: creatingViewsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

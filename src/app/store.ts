import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/app/authSlice.ts';
import creatingViewsReducer from '@/app/creatingViewsSlice.ts';
import deletingViewsReducer from '@/app/deletingViewsSlice.ts';
import savingViewsReducer from '@/app/savingViewsSlice.ts';
import syncingViewsReducer from '@/app/syncingViewsSlice.ts';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    creatingViews: creatingViewsReducer,
    deletingViews: deletingViewsReducer,
    savingViews: savingViewsReducer,
    syncingViews: syncingViewsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '@/app/store';

const initialState: string[] = [];

/** The ids of the ladders being synced by hand, whatever page is open. */
export const syncingViewsSlice = createSlice({
  name: 'syncingViews',
  initialState,
  reducers: {
    syncStarted: (state, action: PayloadAction<string>) => {
      state.push(action.payload);
    },
    syncEnded: (state, action: PayloadAction<string>) =>
      state.filter((id) => id !== action.payload),
  },
});

export const { syncStarted, syncEnded } = syncingViewsSlice.actions;

export const selectIsSyncing = (viewId: string) => (state: RootState) =>
  state.syncingViews.includes(viewId);

export default syncingViewsSlice.reducer;

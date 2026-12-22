import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearTokens } from '@/app/authSlice.ts';
import type { PendingEntity } from '@/features/views/hooks/useSaveEntities.ts';
import { RootState } from '@/app/store';

interface SavingView {
  /** What is being added and removed: each game's own entities. */
  pending: PendingEntity<unknown>[];
  /** What could not be, until the user has seen it. */
  failed: unknown[];
}

const initialState: Record<string, SavingView> = {};

/** The ladders whose changes are being saved, or failed to be, by the ladder's id. */
export const savingViewsSlice = createSlice({
  name: 'savingViews',
  initialState,
  reducers: {
    savingStarted: (
      state,
      action: PayloadAction<{ viewId: string; pending: PendingEntity<unknown>[] }>,
    ) => {
      state[action.payload.viewId] = { pending: action.payload.pending, failed: [] };
    },
    savingEnded: (state, action: PayloadAction<{ viewId: string; failed: unknown[] }>) => {
      const { viewId, failed } = action.payload;
      if (failed.length > 0) state[viewId] = { pending: [], failed };
      else delete state[viewId];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(clearTokens, () => initialState);
  },
});

export const { savingStarted, savingEnded } = savingViewsSlice.actions;

export const selectSavingView = (viewId: string) => (state: RootState) => state.savingViews[viewId];

export default savingViewsSlice.reducer;

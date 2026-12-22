import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearTokens } from '@/app/authSlice.ts';
import { RootState } from '@/app/store';

const initialState: string[] = [];

/** The ids of the ladders the user is deleting, or leaving, of every game. */
export const deletingViewsSlice = createSlice({
  name: 'deletingViews',
  initialState,
  reducers: {
    deletionStarted: (state, action: PayloadAction<string>) => {
      state.push(action.payload);
    },
    deletionEnded: (state, action: PayloadAction<string>) =>
      state.filter((id) => id !== action.payload),
  },
  extraReducers: (builder) => {
    builder.addCase(clearTokens, () => initialState);
  },
});

export const { deletionStarted, deletionEnded } = deletingViewsSlice.actions;

export const selectDeletingViews = (state: RootState) => state.deletingViews;

export default deletingViewsSlice.reducer;

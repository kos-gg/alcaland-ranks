import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearTokens } from '@/app/authSlice.ts';
import { View } from '@/features/views/model/view.ts';
import { RootState } from '@/app/store';

const initialState: View[] = [];

export const creatingViewsSlice = createSlice({
  name: 'creatingViews',
  initialState,
  reducers: {
    creationStarted: (state, action: PayloadAction<View>) => {
      state.push(action.payload);
    },
    creationIncomplete: (state, action: PayloadAction<string>) => {
      const view = state.find((v) => v.simpleView.id === action.payload);
      if (view) view.status = 'incomplete';
    },
    creationEnded: (state, action: PayloadAction<string>) =>
      state.filter((v) => v.simpleView.id !== action.payload),
  },
  extraReducers: (builder) => {
    builder.addCase(clearTokens, () => initialState);
  },
});

export const { creationStarted, creationIncomplete, creationEnded } = creatingViewsSlice.actions;

export const selectCreatingViews = (state: RootState) => state.creatingViews;

export default creatingViewsSlice.reducer;

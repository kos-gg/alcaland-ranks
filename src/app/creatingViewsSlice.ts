import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearTokens } from '@/app/authSlice.ts';
import { View } from '@/features/views/model/view.ts';
import { RootState } from '@/app/store';

const initialState: View[] = [];

/** The ladders the user asked for that the backend is still creating, of every game. */
export const creatingViewsSlice = createSlice({
  name: 'creatingViews',
  initialState,
  reducers: {
    creationStarted: (state, action: PayloadAction<View>) => {
      state.push(action.payload);
    },
    /** It is taking long: once the backend lists it, it can be opened, but members are missing. */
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

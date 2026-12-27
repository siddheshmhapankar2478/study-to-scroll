import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type SnackbarData = { message: string; type: 'success' | 'error' };

const initialState: { snackbar: SnackbarData | null } = { snackbar: null };

const utilsSlice = createSlice({
  name: 'utils',
  initialState,
  reducers: {
    // Shows a short message at the top of the screen, on any screen.
    setSnackbar: (state, action: PayloadAction<SnackbarData>) => {
      state.snackbar = action.payload;
    },
    clearSnackbar: state => {
      state.snackbar = null;
    },
  },
});

export const { setSnackbar, clearSnackbar } = utilsSlice.actions;
export default utilsSlice.reducer;

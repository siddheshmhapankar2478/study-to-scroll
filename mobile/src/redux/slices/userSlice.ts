import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

type UserState = {
  // null until the user logs in.
  user: { id: number; email: string } | null;
  token: string | null;
  // False until the app has looked, at startup, for a saved login.
  isRestored: boolean;
};

const initialState: UserState = { user: null, token: null, isRestored: false };

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setSession: (state, action: PayloadAction<Pick<UserState, 'user' | 'token'>>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isRestored = true;
    },
    logOut: () => ({ ...initialState, isRestored: true }),
  },
});

export const { setSession, logOut } = userSlice.actions;
export default userSlice.reducer;

import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

type UserState = {
  // null until the user logs in.
  user: { id: number; email: string } | null;
  accessToken: string | null;
};

const initialState: UserState = { user: null, accessToken: null };

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setSession: (state, action: PayloadAction<Pick<UserState, 'user' | 'accessToken'>>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },
    logOut: () => initialState,
  },
});

export const { setSession, logOut } = userSlice.actions;
export default userSlice.reducer;

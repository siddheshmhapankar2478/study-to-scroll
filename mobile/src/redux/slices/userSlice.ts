import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

type UserState = {
  // null until the user logs in.
  user: { id: number; email: string } | null;
  accessToken: string | null;
  // TODO: dummy for now. Replace with real checks of the phone's permissions.
  hasAllPermissions: boolean;
};

const initialState: UserState = { user: null, accessToken: null, hasAllPermissions: false };

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setSession: (state, action: PayloadAction<Pick<UserState, 'user' | 'accessToken'>>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },
    setHasAllPermissions: (state, action: PayloadAction<boolean>) => {
      state.hasAllPermissions = action.payload;
    },
    logOut: () => initialState,
  },
});

export const { setSession, setHasAllPermissions, logOut } = userSlice.actions;
export default userSlice.reducer;

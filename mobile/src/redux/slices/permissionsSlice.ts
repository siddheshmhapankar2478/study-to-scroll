import { createSlice } from '@reduxjs/toolkit';
import type { Dispatch, PayloadAction } from '@reduxjs/toolkit';
import { getPermissionStatus } from '../../utils/permissions';
import type { PermissionStatus } from '../../utils/permissions';

// null until the phone has been checked, when the Permissions screen first opens.
// This belongs to the phone, not the account, so logging out keeps it.
const initialState: { status: PermissionStatus | null } = { status: null };

const permissionsSlice = createSlice({
  name: 'permissions',
  initialState,
  reducers: {
    setPermissionStatus: (state, action: PayloadAction<PermissionStatus>) => {
      state.status = action.payload;
    },
  },
  selectors: {
    selectHasAllPermissions: state =>
      state.status !== null && Object.values(state.status).every(Boolean),
  },
});

// Checks the phone again. The user can change a permission in the phone's
// settings at any time, so screens that depend on one call this when the app
// comes back to the front.
export const refreshPermissions = () => async (dispatch: Dispatch) => {
  dispatch(permissionsSlice.actions.setPermissionStatus(await getPermissionStatus()));
};

export const { selectHasAllPermissions } = permissionsSlice.selectors;
export default permissionsSlice.reducer;

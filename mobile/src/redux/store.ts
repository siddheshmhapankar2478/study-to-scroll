import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import utilsReducer from './slices/utilsSlice';

export const store = configureStore({ reducer: { utils: utilsReducer } });

export type RootState = ReturnType<typeof store.getState>;

// Use these in components instead of the plain hooks, so state is typed.
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

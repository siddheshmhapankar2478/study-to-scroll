import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// Every screen in the app, with the values it needs when opened (none yet).
export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  Permissions: undefined;
  Focus: undefined;
  LockedApps: undefined;
};

export type ScreenProps<Name extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  Name
>;

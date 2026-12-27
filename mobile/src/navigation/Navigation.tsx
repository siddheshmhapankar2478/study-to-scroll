import React from 'react';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';
import LoginScreen from '../screens/LoginScreen';
import PermissionsScreen from '../screens/PermissionsScreen';
import SignUpScreen from '../screens/SignUpScreen';
import SplashScreen from '../screens/SplashScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import { selectHasAllPermissions } from '../redux/slices/permissionsSlice';
import { useAppSelector } from '../redux/store';
import { colors } from '../theme/colors';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

// The app's background shows behind screens while they slide in.
const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.background },
};

export default function Navigation() {
  const isRestored = useAppSelector(state => state.user.isRestored);
  const isLoggedIn = useAppSelector(state => state.user.user !== null);
  const hasAllPermissions = useAppSelector(selectHasAllPermissions);

  // Only the screens for the current state exist, so the app moves by itself
  // when the user logs in, allows the permissions, or logs out.
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isRestored ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : !isLoggedIn ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
          </>
        ) : !hasAllPermissions ? (
          <Stack.Screen name="Permissions" component={PermissionsScreen} />
        ) : (
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

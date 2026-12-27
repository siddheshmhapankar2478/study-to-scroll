import React from 'react';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FocusScreen from '../screens/FocusScreen';
import LockedAppsScreen from '../screens/LockedAppsScreen';
import LoginScreen from '../screens/LoginScreen';
import PermissionsScreen from '../screens/PermissionsScreen';
import SignUpScreen from '../screens/SignUpScreen';
import SplashScreen from '../screens/SplashScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import { selectHasAllPermissions } from '../redux/slices/permissionsSlice';
import { useAppSelector } from '../redux/store';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/fonts';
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
          <>
            <Stack.Screen name="Focus" component={FocusScreen} />
            <Stack.Screen
              name="LockedApps"
              component={LockedAppsScreen}
              // The only screen with the phone's own top bar, for its title and back arrow.
              options={{
                headerShown: true,
                title: 'Locked apps',
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.text,
                headerTitleStyle: { fontFamily, fontWeight: '700' },
                headerShadowVisible: false,
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

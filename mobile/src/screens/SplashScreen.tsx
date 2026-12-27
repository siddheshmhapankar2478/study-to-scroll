import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import ResponsiveText from '../components/ResponsiveText';
import { logOut, setSession } from '../redux/slices/userSlice';
import { useAppDispatch } from '../redux/store';
import { colors } from '../theme/colors';
import { loadLogin } from '../utils/savedLogin';

// The first screen, shown for a moment while the app looks for a saved login.
// Either result makes Navigation swap this screen for Welcome or the app.
export default function SplashScreen() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    loadLogin().then(login => {
      dispatch(login ? setSession({ user: login.user, token: login.token }) : logOut());
    });
  }, [dispatch]);

  return (
    <View style={styles.screen}>
      <ResponsiveText accessibilityRole="header" size={32} fontWeight="700">
        Study to Scroll
      </ResponsiveText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});

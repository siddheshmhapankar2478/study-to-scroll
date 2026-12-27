import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import ResponsiveText from '../components/ResponsiveText';
import { logOut } from '../redux/slices/userSlice';
import { useAppDispatch, useAppSelector } from '../redux/store';
import { colors } from '../theme/colors';
import { clearLogin } from '../utils/savedLogin';

// TODO: dummy screen. The real one has the focus timer and gem balance.
export default function DashboardScreen() {
  const dispatch = useAppDispatch();
  const logOutOfApp = async () => {
    await clearLogin();
    dispatch(logOut());
  };
  const email = useAppSelector(state => state.user.user?.email);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.text}>
        <ResponsiveText accessibilityRole="header" size={32} fontWeight="700">
          Dashboard
        </ResponsiveText>
        <ResponsiveText size={16} color={colors.textMuted}>
          Dummy screen. Logged in as {email}
        </ResponsiveText>
      </View>
      <Button label="Log out" variant="secondary" onPress={logOutOfApp} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: 24 },
  text: { flex: 1, justifyContent: 'center', gap: 12 },
});

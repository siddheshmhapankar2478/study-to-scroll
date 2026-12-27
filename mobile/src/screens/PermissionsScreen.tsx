import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import ResponsiveText from '../components/ResponsiveText';
import { setHasAllPermissions } from '../redux/slices/userSlice';
import { useAppDispatch } from '../redux/store';
import { colors } from '../theme/colors';

// TODO: dummy screen. The real one asks for one permission at a time.
export default function PermissionsScreen() {
  const dispatch = useAppDispatch();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.text}>
        <ResponsiveText accessibilityRole="header" size={32} fontWeight="700">
          Permissions
        </ResponsiveText>
        <ResponsiveText size={16} color={colors.textMuted}>
          Dummy screen. Study to Scroll will ask for the permissions it needs here.
        </ResponsiveText>
      </View>
      <Button label="Allow all" onPress={() => dispatch(setHasAllPermissions(true))} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: 24 },
  text: { flex: 1, justifyContent: 'center', gap: 12 },
});

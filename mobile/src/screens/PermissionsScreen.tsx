import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/Button';
import ResponsiveText from '../components/ResponsiveText';
import useAppState from '../hooks/useAppState';
import { refreshPermissions } from '../redux/slices/permissionsSlice';
import { useAppDispatch, useAppSelector } from '../redux/store';
import { colors } from '../theme/colors';
import { confirmAutoLaunch, PERMISSIONS, requestPermission } from '../utils/permissions';
import type { PermissionKey } from '../utils/permissions';

// Asks for one permission at a time. It checks the phone when it opens and
// each time the app comes back from settings, which moves it to the next
// permission, and to the dashboard after the last one.
export default function PermissionsScreen() {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const status = useAppSelector(state => state.permissions.status);
  // The permission the user last tried to allow.
  const [tried, setTried] = useState<PermissionKey | null>(null);
  const [isWhyOpen, setIsWhyOpen] = useState(false);

  useEffect(() => {
    dispatch(refreshPermissions());
  }, [dispatch]);
  useAppState({ onForeground: () => dispatch(refreshPermissions()) });

  const steps = PERMISSIONS.filter(permission => status?.[permission.key] !== undefined);
  const current = steps.find(permission => !status?.[permission.key]);
  if (!current) {
    return <View style={styles.screen} />;
  }

  const stepNumber = steps.indexOf(current) + 1;
  const isAutoLaunch = current.key === 'autoLaunch';
  const hasTried = tried === current.key;

  const allow = async () => {
    await requestPermission(current.key);
    setTried(current.key);
    // The notifications pop-up does not always count as leaving the app.
    dispatch(refreshPermissions());
  };

  const confirm = () => {
    confirmAutoLaunch();
    dispatch(refreshPermissions());
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`Step ${stepNumber} of ${steps.length}`}
        style={styles.progress}
      >
        {steps.map((step, index) => (
          <View
            key={step.key}
            style={[styles.progressPart, index < stepNumber && styles.progressPartDone]}
          />
        ))}
      </View>

      <View style={styles.text}>
        <ResponsiveText size={14} fontWeight="600" color={colors.accent}>
          Step {stepNumber} of {steps.length}
        </ResponsiveText>
        <ResponsiveText
          accessibilityRole="header"
          size={32}
          lineHeight={38}
          fontWeight="700"
          letterSpacing={-0.5}
        >
          {current.title}
        </ResponsiveText>
        <ResponsiveText size={16} lineHeight={24} color={colors.textMuted}>
          {current.text}
        </ResponsiveText>
      </View>

      <View style={styles.actions}>
        {hasTried && !isAutoLaunch && (
          <ResponsiveText
            accessibilityLiveRegion="polite"
            size={14}
            color={colors.error}
            align="center"
          >
            This is still off. Tap Allow and turn it on to continue.
          </ResponsiveText>
        )}
        <Button label={isAutoLaunch ? 'Open settings' : 'Allow'} onPress={allow} />
        {isAutoLaunch && (
          // The app cannot read this setting, so the user confirms it.
          <Button
            label="I've turned it on"
            variant="secondary"
            disabled={!hasTried}
            onPress={confirm}
          />
        )}
        <Button
          label="Why these permissions?"
          variant="tertiary"
          onPress={() => setIsWhyOpen(true)}
        />
      </View>

      <Modal
        visible={isWhyOpen}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="slide"
        onRequestClose={() => setIsWhyOpen(false)}
      >
        <Pressable
          accessibilityLabel="Close"
          style={styles.backdrop}
          onPress={() => setIsWhyOpen(false)}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
          <ResponsiveText accessibilityRole="header" size={22} fontWeight="700">
            Why these permissions?
          </ResponsiveText>
          {steps.map(step => (
            <View key={step.key} style={styles.reason}>
              <ResponsiveText size={16} fontWeight="600">
                {step.title}
              </ResponsiveText>
              <ResponsiveText size={14} lineHeight={20} color={colors.textMuted}>
                {step.reason}
              </ResponsiveText>
            </View>
          ))}
          <Button label="Got it" variant="secondary" onPress={() => setIsWhyOpen(false)} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: 24 },
  progress: { flexDirection: 'row', gap: 6, marginTop: 12 },
  progressPart: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surface,
  },
  progressPartDone: { backgroundColor: colors.primary },
  text: { flex: 1, justifyContent: 'center', gap: 12 },
  actions: { gap: 12 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 16,
  },
  reason: { gap: 2 },
});

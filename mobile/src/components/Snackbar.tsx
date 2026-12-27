import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ResponsiveText from './ResponsiveText';
import { clearSnackbar } from '../redux/slices/utilsSlice';
import { useAppDispatch, useAppSelector } from '../redux/store';

const SHOW_FOR_MS = 3000;

const LOOKS = {
  success: { backgroundColor: '#F1F9F4', borderColor: '#1CB451', icon: '✓' },
  error: { backgroundColor: '#FCEFEA', borderColor: '#D85C5E', icon: '!' },
};

// The message bar at the top of the screen. It is placed once in App and
// shown from anywhere with: dispatch(setSnackbar({ message, type }))
export default function Snackbar() {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const snackbar = useAppSelector(state => state.utils.snackbar);

  // Closes by itself. A new message restarts the wait.
  useEffect(() => {
    if (!snackbar) return;
    const timer = setTimeout(() => dispatch(clearSnackbar()), SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [snackbar, dispatch]);

  if (!snackbar) return null;
  const { backgroundColor, borderColor, icon } = LOOKS[snackbar.type];

  return (
    <View pointerEvents="box-none" style={[styles.container, { top: insets.top + 24 }]}>
      <View
        accessibilityLiveRegion="polite"
        style={[styles.snackbar, { backgroundColor, borderColor }]}
      >
        <View style={[styles.icon, { backgroundColor: borderColor }]}>
          <ResponsiveText size={16} fontWeight="700">
            {icon}
          </ResponsiveText>
        </View>
        <ResponsiveText color="#111111" numberOfLines={5} style={styles.message}>
          {snackbar.message}
        </ResponsiveText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close message"
          hitSlop={12}
          onPress={() => dispatch(clearSnackbar())}
        >
          <ResponsiveText size={16} color="#666666">
            ✕
          </ResponsiveText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: 24, right: 24 },
  snackbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    elevation: 4,
  },
  icon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  message: { flex: 1 },
});

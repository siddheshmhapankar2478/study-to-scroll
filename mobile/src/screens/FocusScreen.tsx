import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import ResponsiveText from '../components/ResponsiveText';
import useCountdown from '../hooks/useCountdown';
import type { ScreenProps } from '../navigation/types';
import { logOut } from '../redux/slices/userSlice';
import { setSnackbar } from '../redux/slices/utilsSlice';
import { useAppDispatch } from '../redux/store';
import NativeLockedApps from '../specs/NativeLockedApps';
import { colors } from '../theme/colors';
import { endSession, getMe, startSession } from '../utils/api';
import type { Me } from '../utils/api';
import { clearLogin } from '../utils/savedLogin';

// 95 seconds -> "01:35"
const formatTime = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

// The home screen: the gem balance and the focus timer. A session is started
// and ended on the server, which also decides the gems, so the timer here only
// shows the time.
export default function FocusScreen({ navigation }: ScreenProps<'Focus'>) {
  const dispatch = useAppDispatch();
  const [balance, setBalance] = useState(0);
  // Session length and gems per session. Empty until the server has answered.
  const [rules, setRules] = useState<Me['rules']>();
  // When the running session ends, in phone time. Empty when none is running.
  const [endsAt, setEndsAt] = useState<number>();
  // Gems from the session that just ended. Empty before the first one ends.
  const [lastEarned, setLastEarned] = useState<number>();
  const [isBusy, setIsBusy] = useState(false);
  const secondsLeft = useCountdown(endsAt);

  const showError = useCallback(
    (error: unknown) => dispatch(setSnackbar({ message: (error as Error).message, type: 'error' })),
    [dispatch],
  );

  // Asks the server for the balance and any running session. The timer picks
  // up where it was if the app was closed during a session.
  const load = useCallback(async () => {
    setIsBusy(true);
    try {
      const me = await getMe();
      setBalance(me.balance);
      setRules(me.rules);
      const sessionEndsAt = me.session ? Date.now() + me.session.secondsLeft * 1000 : undefined;
      setEndsAt(sessionEndsAt);
      // Keeps the lock in step: while a session runs, no app stays unlocked.
      if (sessionEndsAt) NativeLockedApps.sessionStarted(sessionEndsAt);
      else NativeLockedApps.sessionEnded();
    } catch (error) {
      showError(error);
    } finally {
      setIsBusy(false);
    }
  }, [showError]);

  // Loads when the screen opens and each time the user comes back to it, so
  // gems spent on the Locked apps screen show up here.
  useEffect(() => navigation.addListener('focus', load), [navigation, load]);

  const start = async () => {
    setIsBusy(true);
    try {
      const { session } = await startSession();
      setLastEarned(undefined);
      const sessionEndsAt = Date.now() + session.secondsLeft * 1000;
      setEndsAt(sessionEndsAt);
      // A session locks every app again, even ones unlocked with gems.
      NativeLockedApps.sessionStarted(sessionEndsAt);
    } catch (error) {
      showError(error);
    } finally {
      setIsBusy(false);
    }
  };

  // Warns first if starting would end an unlock the user paid for.
  const confirmStart = async () => {
    const lockedApps = await NativeLockedApps.getLockedApps();
    if (!lockedApps.some(app => app.unlockedUntil > Date.now())) {
      start();
      return;
    }
    Alert.alert(
      'Start session?',
      'Your unlocked apps will be locked again. Unused minutes are not refunded.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Start session', onPress: start },
      ],
    );
  };

  const end = useCallback(async () => {
    setIsBusy(true);
    try {
      const result = await endSession();
      setBalance(result.balance);
      setLastEarned(result.gemsEarned);
      setEndsAt(undefined);
      NativeLockedApps.sessionEnded();
    } catch (error) {
      showError(error);
    } finally {
      setIsBusy(false);
    }
  }, [showError]);

  // The timer reached zero: end the session to collect the gems.
  useEffect(() => {
    if (secondsLeft === 0) end();
  }, [secondsLeft, end]);

  const confirmEnd = () =>
    Alert.alert('End session?', 'You will not earn gems for this session.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'End session', style: 'destructive', onPress: end },
    ]);

  const logOutOfApp = async () => {
    await clearLogin();
    dispatch(logOut());
  };

  // What the ring, the line under it and the button show in each state.
  let ringText = '';
  let message = '';
  let button = <Button label="Try again" onPress={load} disabled={isBusy} />;
  if (secondsLeft !== undefined && secondsLeft > 0) {
    ringText = formatTime(secondsLeft);
    message = `Keep your phone down to earn ${rules?.gemsPerSession} gems.`;
    button = (
      <Button label="End session" variant="secondary" onPress={confirmEnd} disabled={isBusy} />
    );
  } else if (secondsLeft === 0) {
    // Shown for a moment while the gems are collected, or until it works if the internet is down.
    ringText = '00:00';
    message = 'Session finished. Collecting your gems.';
    button = <Button label="Collect gems" onPress={end} disabled={isBusy} />;
  } else if (rules) {
    ringText = lastEarned ? `+${lastEarned}` : formatTime(rules.sessionMinutes * 60);
    message =
      lastEarned === undefined
        ? `Study for ${rules.sessionMinutes} minutes to earn ${rules.gemsPerSession} gems.`
        : lastEarned > 0
        ? `You earned ${lastEarned} gems. Ready for another?`
        : 'Session ended early, so no gems this time.';
    button = <Button label="Start focus timer" onPress={confirmStart} disabled={isBusy} />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.top}>
        <Button label="Log out" variant="tertiary" onPress={logOutOfApp} />
        <View style={styles.balance} accessible accessibilityLabel={`${balance} gems`}>
          <ResponsiveText size={16} fontWeight="700" color={colors.accent}>
            {balance} gems
          </ResponsiveText>
        </View>
      </View>

      <View style={styles.middle}>
        <View style={styles.ring}>
          <ResponsiveText accessibilityRole="timer" size={56} fontWeight="700">
            {ringText}
          </ResponsiveText>
        </View>
        <ResponsiveText size={16} lineHeight={24} color={colors.textMuted} align="center">
          {message}
        </ResponsiveText>
      </View>

      <View style={styles.buttons}>
        {button}
        <Button
          label="Choose apps to lock"
          variant="tertiary"
          onPress={() => navigation.navigate('LockedApps')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: 24 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  balance: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 32 },
  buttons: { gap: 12 },
  ring: {
    width: '75%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 10,
    borderColor: colors.accent,
  },
});

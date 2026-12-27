import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/Button';
import ImageComponent from '../components/ImageComponent';
import ResponsiveText from '../components/ResponsiveText';
import { setSnackbar } from '../redux/slices/utilsSlice';
import { useAppDispatch } from '../redux/store';
import NativeLockedApps from '../specs/NativeLockedApps';
import type { InstalledApp, LockedApp } from '../specs/NativeLockedApps';
import { colors } from '../theme/colors';
import { getMe, unlockApp } from '../utils/api';
import type { Me } from '../utils/api';

// Lists the apps on the phone with a switch each. Switched-on apps are locked,
// and a locked app can be unlocked for a few minutes by spending gems.
// The choice is saved on the phone right away, so there is no Save button.
export default function LockedAppsScreen() {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  // Empty until the phone has answered.
  const [apps, setApps] = useState<InstalledApp[]>();
  const [locked, setLocked] = useState<LockedApp[]>([]);
  // The gem balance and the price of an unlock. Empty until the server has answered.
  const [me, setMe] = useState<Me>();
  const [isBusy, setIsBusy] = useState(false);

  const showError = (error: unknown) =>
    dispatch(setSnackbar({ message: (error as Error).message, type: 'error' }));

  useEffect(() => {
    NativeLockedApps.getInstalledApps().then(setApps);
    NativeLockedApps.getLockedApps().then(setLocked);
    getMe()
      .then(setMe)
      .catch(error => dispatch(setSnackbar({ message: error.message, type: 'error' })));
  }, [dispatch]);

  const toggle = (packageName: string) => {
    const next = locked.some(app => app.packageName === packageName)
      ? locked.filter(app => app.packageName !== packageName)
      : [...locked, { packageName, unlockedUntil: 0 }];
    setLocked(next);
    NativeLockedApps.setLockedApps(next.map(app => app.packageName));
  };

  // The server takes the gems first. Only then does the phone open the app.
  const unlock = async (packageName: string) => {
    setIsBusy(true);
    try {
      const { minutes, balance } = await unlockApp(packageName);
      NativeLockedApps.unlockApp(packageName, minutes);
      setMe(current => current && { ...current, balance });
      setLocked(await NativeLockedApps.getLockedApps());
      NativeLockedApps.openApp(packageName);
    } catch (error) {
      showError(error);
    } finally {
      setIsBusy(false);
    }
  };

  const renderApp = ({ item }: { item: InstalledApp }) => {
    const lockedApp = locked.find(app => app.packageName === item.packageName);
    const minutesLeft = lockedApp ? Math.ceil((lockedApp.unlockedUntil - Date.now()) / 60000) : 0;

    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <ImageComponent
            source={{ uri: `data:image/png;base64,${item.icon}` }}
            style={styles.icon}
          />
          <View style={styles.name}>
            <ResponsiveText size={16} fontWeight="600" numberOfLines={1}>
              {item.name}
            </ResponsiveText>
            {lockedApp && (
              <ResponsiveText size={13} color={colors.textMuted}>
                {minutesLeft > 0 ? `Unlocked · ${minutesLeft} min left` : 'Locked'}
              </ResponsiveText>
            )}
          </View>
          <Switch
            accessibilityLabel={`Lock ${item.name}`}
            value={lockedApp !== undefined}
            onValueChange={() => toggle(item.packageName)}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.text}
          />
        </View>
        {lockedApp && minutesLeft <= 0 && me && (
          <Button
            label={`Unlock ${me.rules.unlockMinutes} min · ${me.rules.gemsPerUnlock} gems`}
            variant="tertiary"
            disabled={isBusy}
            onPress={() => unlock(item.packageName)}
          />
        )}
      </View>
    );
  };

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
      data={apps}
      // Redraws the rows when the locked apps or the balance change.
      extraData={[locked, me, isBusy]}
      keyExtractor={app => app.packageName}
      ListHeaderComponent={
        <ResponsiveText size={16} lineHeight={24} color={colors.textMuted}>
          {apps
            ? `You have ${me?.balance ?? '…'} gems. Turn on the apps you want locked.`
            : 'Loading your apps…'}
        </ResponsiveText>
      }
      renderItem={renderApp}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: 24, gap: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 40, height: 40 },
  name: { flex: 1 },
});

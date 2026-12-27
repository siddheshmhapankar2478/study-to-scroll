import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ImageComponent from '../components/ImageComponent';
import ResponsiveText from '../components/ResponsiveText';
import NativeLockedApps from '../specs/NativeLockedApps';
import type { InstalledApp } from '../specs/NativeLockedApps';
import { colors } from '../theme/colors';

// Lists the apps on the phone with a switch each. Switched-on apps are locked.
// The choice is saved on the phone right away, so there is no Save button.
export default function LockedAppsScreen() {
  const insets = useSafeAreaInsets();
  // Empty until the phone has answered.
  const [apps, setApps] = useState<InstalledApp[]>();
  const [locked, setLocked] = useState<string[]>([]);

  useEffect(() => {
    NativeLockedApps.getInstalledApps().then(setApps);
    NativeLockedApps.getLockedApps().then(setLocked);
  }, []);

  const toggle = (packageName: string) => {
    const next = locked.includes(packageName)
      ? locked.filter(name => name !== packageName)
      : [...locked, packageName];
    setLocked(next);
    NativeLockedApps.setLockedApps(next);
  };

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 24 }]}
      data={apps}
      keyExtractor={app => app.packageName}
      ListHeaderComponent={
        <ResponsiveText size={16} lineHeight={24} color={colors.textMuted}>
          {apps ? 'Turn on the apps you want locked until you spend gems.' : 'Loading your apps…'}
        </ResponsiveText>
      }
      renderItem={({ item }) => (
        <View style={styles.row}>
          <ImageComponent
            source={{ uri: `data:image/png;base64,${item.icon}` }}
            style={styles.icon}
          />
          <ResponsiveText size={16} fontWeight="600" numberOfLines={1} style={styles.name}>
            {item.name}
          </ResponsiveText>
          <Switch
            accessibilityLabel={`Lock ${item.name}`}
            value={locked.includes(item.packageName)}
            onValueChange={() => toggle(item.packageName)}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.text}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: 24, gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  icon: { width: 40, height: 40 },
  name: { flex: 1 },
});

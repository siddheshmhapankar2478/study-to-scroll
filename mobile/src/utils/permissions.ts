import { PermissionsAndroid, Platform } from 'react-native';
import NativePhonePermissions from '../specs/NativePhonePermissions';

export type PermissionKey = 'usageAccess' | 'overlay' | 'notifications' | 'battery' | 'autoLaunch';

// Whether each permission is allowed. A permission this phone does not have
// (auto launch on most phones) is left out.
export type PermissionStatus = Partial<Record<PermissionKey, boolean>>;

type Permission = {
  key: PermissionKey;
  title: string;
  // Shown when the screen asks for this permission.
  text: string;
  // Shown in the "Why these permissions?" list.
  reason: string;
};

// In the order the Permissions screen asks for them.
export const PERMISSIONS: Permission[] = [
  {
    key: 'usageAccess',
    title: 'Usage access',
    text: 'Lets Study to Scroll see when you open a locked app. Find Study to Scroll in the list and turn it on.',
    reason: 'To know when a locked app is opened.',
  },
  {
    key: 'overlay',
    title: 'Display over other apps',
    text: 'Lets Study to Scroll show the lock on top of a locked app.',
    reason: 'To show the lock on top of another app.',
  },
  {
    key: 'notifications',
    title: 'Notifications',
    text: 'Shows your focus timer while you study.',
    reason: 'To show the timer while studying.',
  },
  {
    key: 'battery',
    title: 'Run in the background',
    text: 'Stops Android from closing the timer and the lock to save battery.',
    reason: 'So Android does not stop the timer or the lock.',
  },
  {
    key: 'autoLaunch',
    title: 'Auto launch',
    text: 'Your phone closes background apps unless auto launch is on. On the page that opens, tap Battery usage and turn on Allow auto launch.',
    reason: 'Your phone closes background apps even with the other permissions.',
  },
];

export async function getPermissionStatus(): Promise<PermissionStatus> {
  const { needsAutoLaunch, autoLaunch, ...status } = await NativePhonePermissions.getStatus();
  return needsAutoLaunch ? { ...status, autoLaunch } : status;
}

// Asks for one permission. Android 13 and later can ask for notifications in a
// pop-up. Everything else is a switch on a settings page, which this opens.
export async function requestPermission(key: PermissionKey) {
  if (key === 'notifications' && Number(Platform.Version) >= 33) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    // Android stops showing the pop-up after two refusals.
    if (result !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      return;
    }
  }
  NativePhonePermissions.openSettings(key);
}

export function confirmAutoLaunch() {
  NativePhonePermissions.confirmAutoLaunch();
}

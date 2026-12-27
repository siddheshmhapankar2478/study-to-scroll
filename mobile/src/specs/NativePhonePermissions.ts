import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

// The Kotlin side is android/app/src/main/java/com/studytoscroll/permissions.
// React Native reads this file at build time to generate the link between the two,
// so rebuild the app (npm run android) after changing it.
export interface Spec extends TurboModule {
  // Whether each permission is allowed right now.
  getStatus(): Promise<{
    usageAccess: boolean;
    overlay: boolean;
    notifications: boolean;
    battery: boolean;
    // The app cannot read this setting, so it is true once the user says it is on.
    autoLaunch: boolean;
    // Only phones that have the auto-launch setting (Realme, Oppo, OnePlus).
    needsAutoLaunch: boolean;
  }>;
  // Opens the phone's settings page for one permission.
  openSettings(permission: string): void;
  // Remembers that the user said auto launch is on.
  confirmAutoLaunch(): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativePhonePermissions');

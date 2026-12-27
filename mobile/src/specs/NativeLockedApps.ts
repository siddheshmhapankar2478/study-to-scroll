import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export type InstalledApp = {
  // The app's unique id on Android, such as com.instagram.android.
  packageName: string;
  name: string;
  // The app's icon as a base64 PNG.
  icon: string;
};

// The Kotlin side is android/app/src/main/java/com/studytoscroll/lockedapps.
// Rebuild the app (npm run android) after changing this file.
export interface Spec extends TurboModule {
  // Every app with an icon on the home screen, sorted by name.
  getInstalledApps(): Promise<Array<InstalledApp>>;
  // The package names of the apps the user locked. Saved on the phone.
  getLockedApps(): Promise<Array<string>>;
  setLockedApps(packageNames: Array<string>): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeLockedApps');

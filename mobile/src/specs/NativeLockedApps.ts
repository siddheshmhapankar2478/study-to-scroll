import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export type InstalledApp = {
  // The app's unique id on Android, such as com.instagram.android.
  packageName: string;
  name: string;
  // The app's icon as a base64 PNG.
  icon: string;
};

export type LockedApp = {
  packageName: string;
  // The phone time, in milliseconds, when its unlock ends. 0 if it was never unlocked.
  unlockedUntil: number;
};

// The Kotlin side is android/app/src/main/java/com/studytoscroll/lockedapps.
// Rebuild the app (npm run android) after changing this file.
export interface Spec extends TurboModule {
  // Every app with an icon on the home screen, sorted by name.
  getInstalledApps(): Promise<Array<InstalledApp>>;
  // The apps the user locked. Saved on the phone.
  getLockedApps(): Promise<Array<LockedApp>>;
  // Saves the locked apps and starts or stops the lock to match.
  setLockedApps(packageNames: Array<string>): void;
  // Lets a locked app be used for some minutes. Call it after the gems are spent.
  unlockApp(packageName: string, minutes: number): void;
  // Tells the lock a focus session is running until endsAt (phone time in milliseconds).
  // It ends every running unlock, and the lock message says to wait for the session.
  sessionStarted(endsAt: number): void;
  sessionEnded(): void;
  openApp(packageName: string): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeLockedApps');

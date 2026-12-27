package com.studytoscroll

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider
import com.studytoscroll.lockedapps.LockedAppsModule
import com.studytoscroll.permissions.PhonePermissionsModule

// Tells React Native which Kotlin modules this app has. Added in MainApplication.
class NativeModulesPackage : BaseReactPackage() {

  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      when (name) {
        PhonePermissionsModule.NAME -> PhonePermissionsModule(reactContext)
        LockedAppsModule.NAME -> LockedAppsModule(reactContext)
        else -> null
      }

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    listOf(PhonePermissionsModule.NAME, LockedAppsModule.NAME).associateWith { name ->
      ReactModuleInfo(
          name = name,
          className = name,
          canOverrideExistingModule = false,
          needsEagerInit = false,
          isCxxModule = false,
          isTurboModule = true,
      )
    }
  }
}

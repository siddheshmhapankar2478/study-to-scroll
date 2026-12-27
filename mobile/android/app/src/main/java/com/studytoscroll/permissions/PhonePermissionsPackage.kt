package com.studytoscroll.permissions

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

// Tells React Native that PhonePermissionsModule exists. Added in MainApplication.
class PhonePermissionsPackage : BaseReactPackage() {

  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      if (name == PhonePermissionsModule.NAME) PhonePermissionsModule(reactContext) else null

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf(
        PhonePermissionsModule.NAME to
            ReactModuleInfo(
                name = PhonePermissionsModule.NAME,
                className = PhonePermissionsModule.NAME,
                canOverrideExistingModule = false,
                needsEagerInit = false,
                isCxxModule = false,
                isTurboModule = true,
            )
    )
  }
}

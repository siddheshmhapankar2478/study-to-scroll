package com.studytoscroll

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.common.assets.ReactFontManager
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.studytoscroll.lockedapps.LockService

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here.
          add(NativeModulesPackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    // Lets JavaScript use fontFamily: 'Montserrat' with any fontWeight from 100 to 700.
    ReactFontManager.getInstance().addCustomFont(this, "Montserrat", R.font.montserrat)
    loadReactNative(this)
    // The lock stops if the phone restarts or closes it. Opening the app starts it again.
    LockService.startOrStop(this)
  }
}

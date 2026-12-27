package com.studytoscroll.lockedapps

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.drawable.Drawable
import android.util.Base64
import androidx.core.graphics.drawable.toBitmap
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableArray
import com.studytoscroll.specs.NativeLockedAppsSpec
import java.io.ByteArrayOutputStream

// Lists the apps on the phone and remembers which ones the user locked.
// The JavaScript side is src/specs/NativeLockedApps.ts.
class LockedAppsModule(private val context: ReactApplicationContext) :
    NativeLockedAppsSpec(context) {

  // Saved on the phone, so the lock can read the list when the app is closed.
  private val prefs by lazy { context.getSharedPreferences(PREFS, Context.MODE_PRIVATE) }

  override fun getName() = NAME

  // Every app that has an icon on the home screen, except this one, sorted by name.
  override fun getInstalledApps(promise: Promise) {
    val packageManager = context.packageManager
    val homeScreenApps = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)

    val apps = Arguments.createArray()
    packageManager
        .queryIntentActivities(homeScreenApps, 0)
        .map { it.activityInfo.applicationInfo }
        .distinctBy { it.packageName }
        .filter { it.packageName != context.packageName }
        .map { Triple(it.packageName, packageManager.getApplicationLabel(it).toString(), it) }
        .sortedBy { it.second.lowercase() }
        .forEach { (packageName, name, app) ->
          val item = Arguments.createMap()
          item.putString("packageName", packageName)
          item.putString("name", name)
          item.putString("icon", toBase64(packageManager.getApplicationIcon(app)))
          apps.pushMap(item)
        }
    promise.resolve(apps)
  }

  override fun getLockedApps(promise: Promise) {
    val packages = Arguments.createArray()
    prefs.getStringSet(KEY, emptySet())?.forEach { packages.pushString(it) }
    promise.resolve(packages)
  }

  override fun setLockedApps(packages: ReadableArray) {
    val names = (0 until packages.size()).mapNotNull { packages.getString(it) }.toSet()
    prefs.edit().putStringSet(KEY, names).apply()
  }

  // JavaScript cannot receive a picture directly, so the icon is sent as text:
  // a small PNG written in base64, which an Image can show.
  private fun toBase64(icon: Drawable): String {
    val bytes = ByteArrayOutputStream()
    icon.toBitmap(ICON_SIZE, ICON_SIZE).compress(Bitmap.CompressFormat.PNG, 100, bytes)
    return Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP)
  }

  companion object {
    const val NAME = "NativeLockedApps"
    const val PREFS = "lockedApps"
    const val KEY = "packages"
    private const val ICON_SIZE = 96
  }
}

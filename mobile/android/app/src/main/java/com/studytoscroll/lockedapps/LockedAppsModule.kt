package com.studytoscroll.lockedapps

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

// Lets the screens list the phone's apps and change what is locked.
// The JavaScript side is src/specs/NativeLockedApps.ts.
class LockedAppsModule(private val context: ReactApplicationContext) :
    NativeLockedAppsSpec(context) {

  private val store by lazy { LockStore(context) }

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
    val apps = Arguments.createArray()
    store.lockedApps.forEach { packageName ->
      val item = Arguments.createMap()
      item.putString("packageName", packageName)
      item.putDouble("unlockedUntil", store.unlockedUntil(packageName).toDouble())
      apps.pushMap(item)
    }
    promise.resolve(apps)
  }

  override fun setLockedApps(packageNames: ReadableArray) {
    store.lockedApps =
        (0 until packageNames.size()).mapNotNull { packageNames.getString(it) }.toSet()
    LockService.startOrStop(context)
  }

  override fun unlockApp(packageName: String, minutes: Double) {
    store.unlock(packageName, minutes.toInt())
  }

  // A session locks every app again, even ones unlocked with gems.
  override fun sessionStarted(endsAt: Double) {
    store.clearUnlocks()
    store.sessionEndsAt = endsAt.toLong()
  }

  override fun sessionEnded() {
    store.sessionEndsAt = 0
  }

  override fun openApp(packageName: String) {
    context.packageManager.getLaunchIntentForPackage(packageName)?.let {
      context.startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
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
    private const val ICON_SIZE = 96
  }
}

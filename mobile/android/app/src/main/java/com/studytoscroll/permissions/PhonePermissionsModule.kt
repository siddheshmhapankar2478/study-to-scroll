package com.studytoscroll.permissions

import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.os.Process
import android.provider.Settings
import androidx.core.app.NotificationManagerCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.studytoscroll.specs.NativePhonePermissionsSpec

// Checks the phone's permissions and opens their settings pages for the
// Permissions screen. The JavaScript side is src/specs/NativePhonePermissions.ts.
class PhonePermissionsModule(private val context: ReactApplicationContext) :
    NativePhonePermissionsSpec(context) {

  private val prefs by lazy { context.getSharedPreferences("permissions", Context.MODE_PRIVATE) }
  private val packageUri: Uri
    get() = Uri.parse("package:${context.packageName}")

  override fun getName() = NAME

  override fun getStatus(promise: Promise) {
    val needsAutoLaunch = Build.MANUFACTURER.lowercase() in AUTO_LAUNCH_MAKERS
    val status = Arguments.createMap()
    status.putBoolean("usageAccess", hasUsageAccess())
    status.putBoolean("overlay", Settings.canDrawOverlays(context))
    status.putBoolean("notifications", NotificationManagerCompat.from(context).areNotificationsEnabled())
    status.putBoolean("battery", isIgnoringBatteryOptimizations())
    status.putBoolean("autoLaunch", !needsAutoLaunch || prefs.getBoolean(AUTO_LAUNCH_KEY, false))
    status.putBoolean("needsAutoLaunch", needsAutoLaunch)
    promise.resolve(status)
  }

  override fun openSettings(permission: String) {
    val appDetails = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, packageUri)
    // The first page the phone has is opened. Some phones lack the direct pages.
    val pages =
        when (permission) {
          "usageAccess" ->
              listOf(
                  Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, packageUri),
                  Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS),
              )
          "overlay" ->
              listOf(
                  Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, packageUri),
                  Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION),
              )
          "notifications" ->
              if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                listOf(
                    Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                        .putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
                )
              } else {
                emptyList()
              }
          "battery" ->
              listOf(
                  Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, packageUri),
                  Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS),
              )
          // Auto launch is on the app's own info page.
          else -> emptyList()
        }

    for (page in pages + appDetails + Intent(Settings.ACTION_SETTINGS)) {
      try {
        context.startActivity(page.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        return
      } catch (e: Exception) {
        // This phone does not have that page. Try the next one.
      }
    }
  }

  override fun confirmAutoLaunch() {
    prefs.edit().putBoolean(AUTO_LAUNCH_KEY, true).apply()
  }

  private fun hasUsageAccess(): Boolean {
    val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
    val mode =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
          appOps.unsafeCheckOpNoThrow(
              AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), context.packageName)
        } else {
          @Suppress("DEPRECATION")
          appOps.checkOpNoThrow(
              AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), context.packageName)
        }
    return mode == AppOpsManager.MODE_ALLOWED
  }

  private fun isIgnoringBatteryOptimizations(): Boolean {
    val power = context.getSystemService(Context.POWER_SERVICE) as PowerManager
    return power.isIgnoringBatteryOptimizations(context.packageName)
  }

  companion object {
    const val NAME = "NativePhonePermissions"
    private const val AUTO_LAUNCH_KEY = "autoLaunchConfirmed"
    // These makers close background apps unless the user turns on auto launch.
    private val AUTO_LAUNCH_MAKERS = setOf("realme", "oppo", "oneplus")
  }
}

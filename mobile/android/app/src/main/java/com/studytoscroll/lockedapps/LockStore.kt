package com.studytoscroll.lockedapps

import android.content.Context

// What the lock remembers, saved on the phone: which apps are locked, and until
// when each one is unlocked. The screens write it and the lock service reads it.
class LockStore(context: Context) {

  private val prefs = context.getSharedPreferences("lockedApps", Context.MODE_PRIVATE)

  // Package names of the locked apps, such as com.instagram.android.
  var lockedApps: Set<String>
    get() = prefs.getStringSet("packages", emptySet()) ?: emptySet()
    set(value) = prefs.edit().putStringSet("packages", value).apply()

  // The phone time, in milliseconds, when the app's unlock ends. 0 if it was never unlocked.
  fun unlockedUntil(packageName: String) = prefs.getLong("unlockedUntil:$packageName", 0)

  fun unlock(packageName: String, minutes: Int) {
    val until = System.currentTimeMillis() + minutes * 60_000L
    prefs.edit().putLong("unlockedUntil:$packageName", until).apply()
  }

  // The phone time, in milliseconds, when the running focus session ends. 0 when none is running.
  var sessionEndsAt: Long
    get() = prefs.getLong("sessionEndsAt", 0)
    set(value) = prefs.edit().putLong("sessionEndsAt", value).apply()

  val isSessionRunning: Boolean
    get() = sessionEndsAt > System.currentTimeMillis()

  // Ends every running unlock, so all locked apps are locked again.
  fun clearUnlocks() {
    val editor = prefs.edit()
    prefs.all.keys.filter { it.startsWith("unlockedUntil:") }.forEach { editor.remove(it) }
    editor.apply()
  }

  // True when the app is locked and has no unlock running.
  fun isBlocked(packageName: String) =
      packageName in lockedApps && unlockedUntil(packageName) <= System.currentTimeMillis()
}

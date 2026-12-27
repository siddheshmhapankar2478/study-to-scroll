package com.studytoscroll.lockedapps

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat

// The lock. It keeps running when the app is closed, checks once a second which
// app is on screen, and covers a locked app with a full-screen message.
//
// It is a "foreground service": Android lets it keep running because it shows
// a permanent notification.
class LockService : Service() {

  private val handler = Handler(Looper.getMainLooper())
  private lateinit var store: LockStore
  private lateinit var usageStats: UsageStatsManager
  private lateinit var windowManager: WindowManager

  // The app on screen now, and the time up to which the phone was asked about it.
  private var openApp = ""
  private var checkedUntil = 0L

  // The lock message. Null while it is not on screen.
  private var overlay: View? = null

  private val everySecond =
      object : Runnable {
        override fun run() {
          check()
          handler.postDelayed(this, 1000)
        }
      }

  override fun onCreate() {
    super.onCreate()
    store = LockStore(this)
    usageStats = getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
    windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
    // The first check looks back an hour to find the app that is open now.
    checkedUntil = System.currentTimeMillis() - 60 * 60 * 1000
    showNotification()
    handler.post(everySecond)
  }

  override fun onDestroy() {
    handler.removeCallbacks(everySecond)
    hideOverlay()
    super.onDestroy()
  }

  // If Android stops the service to free memory, it starts it again when it can.
  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int) = START_STICKY

  // Nothing connects to this service directly.
  override fun onBind(intent: Intent?): IBinder? = null

  private fun check() {
    openApp = findOpenApp()
    if (store.isBlocked(openApp)) showOverlay(openApp) else hideOverlay()
  }

  // Android keeps a log of apps coming to the screen (this needs the usage
  // access permission). The app on screen is the last one in that log.
  private fun findOpenApp(): String {
    val now = System.currentTimeMillis()
    val events = usageStats.queryEvents(checkedUntil, now)
    // Entries can arrive a little late, so the next check re-reads two seconds.
    checkedUntil = now - 2000

    var app = openApp
    val event = UsageEvents.Event()
    while (events.hasNextEvent()) {
      events.getNextEvent(event)
      if (event.eventType == UsageEvents.Event.ACTIVITY_RESUMED) app = event.packageName
    }
    return app
  }

  // Draws the lock message on top of the locked app (this needs the display
  // over other apps permission).
  private fun showOverlay(lockedApp: String) {
    if (overlay != null) return

    val appName =
        packageManager.getApplicationLabel(packageManager.getApplicationInfo(lockedApp, 0))
    val padding = (32 * resources.displayMetrics.density).toInt()

    val title =
        TextView(this).apply {
          text = "$appName is locked"
          textSize = 28f
          typeface = Typeface.DEFAULT_BOLD
          gravity = Gravity.CENTER
          setTextColor(Color.WHITE)
        }
    val message =
        TextView(this).apply {
          text =
              if (store.isSessionRunning) {
                "Locked until your focus session ends."
              } else {
                "Study first. Then spend your gems in Study to Scroll to unlock it."
              }
          textSize = 16f
          gravity = Gravity.CENTER
          setTextColor(Color.parseColor("#B7C4DC"))
          setPadding(0, padding / 2, 0, padding)
        }
    val openOurApp =
        Button(this).apply {
          text = "Open Study to Scroll"
          isAllCaps = false
          setTextColor(Color.parseColor("#1A1300"))
          setBackgroundColor(Color.parseColor("#FFC53D"))
          setOnClickListener { open(packageManager.getLaunchIntentForPackage(packageName)) }
        }
    val closeApp =
        Button(this).apply {
          text = "Close $appName"
          isAllCaps = false
          setTextColor(Color.parseColor("#4FE3C1"))
          setBackgroundColor(Color.TRANSPARENT)
          // Goes to the home screen. The next check sees that and removes the message.
          setOnClickListener { open(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)) }
        }

    val layout =
        LinearLayout(this).apply {
          orientation = LinearLayout.VERTICAL
          gravity = Gravity.CENTER
          setBackgroundColor(Color.parseColor("#172740"))
          setPadding(padding, padding, padding, padding)
          addView(title)
          addView(message)
          addView(openOurApp)
          addView(closeApp)
        }

    val fullScreenOnTop =
        WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            // Also covers the status bar at the top and the strip at the bottom.
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.OPAQUE,
        )
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      // Draw around the camera hole too, instead of leaving a strip at the top.
      fullScreenOnTop.layoutInDisplayCutoutMode =
          WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
    }
    try {
      windowManager.addView(layout, fullScreenOnTop)
      overlay = layout
    } catch (e: Exception) {
      // The display over other apps permission was taken away. Nothing can be drawn.
    }
  }

  private fun hideOverlay() {
    overlay?.let { windowManager.removeView(it) }
    overlay = null
  }

  private fun open(intent: Intent?) {
    intent?.let { startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
  }

  private fun showNotification() {
    val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      manager.createNotificationChannel(
          NotificationChannel(CHANNEL, "App lock", NotificationManager.IMPORTANCE_LOW))
    }
    val notification =
        NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(applicationInfo.icon)
            .setContentTitle("Study to Scroll is locking your apps")
            .setOngoing(true)
            .build()
    // Android 14 and later need to be told what kind of foreground service this is.
    val type =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
          ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
        } else {
          0
        }
    ServiceCompat.startForeground(this, 1, notification, type)
  }

  companion object {
    private const val CHANNEL = "lock"

    // Runs the service while at least one app is locked, and stops it otherwise.
    // Called when the app opens and when the list of locked apps changes.
    fun startOrStop(context: Context) {
      val service = Intent(context, LockService::class.java)
      try {
        if (LockStore(context).lockedApps.isEmpty()) {
          context.stopService(service)
        } else {
          ContextCompat.startForegroundService(context, service)
        }
      } catch (e: Exception) {
        // Android refuses to start it while the app is in the background.
        // It starts the next time the app is opened.
      }
    }
  }
}

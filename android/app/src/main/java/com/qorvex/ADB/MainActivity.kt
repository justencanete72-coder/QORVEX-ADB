package com.qorvex.adb

import android.app.Activity
import android.os.Bundle
import android.os.Build
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Button
import android.view.Gravity
import android.graphics.Color
import android.content.pm.PackageManager
import rikka.shizuku.Shizuku

class MainActivity : Activity() {
    private lateinit var status: TextView
    private val requestCode = 4102
    private val permissionListener = Shizuku.OnRequestPermissionResultListener { code, result ->
        if (code == requestCode) updateStatus()
    }
    private val binderReceived = Shizuku.OnBinderReceivedListener { updateStatus() }
    private val binderDead = Shizuku.OnBinderDeadListener { updateStatus() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Shizuku.addRequestPermissionResultListener(permissionListener)
        Shizuku.addBinderReceivedListener(binderReceived)
        Shizuku.addBinderDeadListener(binderDead)
        buildUi()
        updateStatus()
    }

    private fun buildUi() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(28, 48, 28, 28)
            setBackgroundColor(Color.rgb(5, 5, 5))
        }
        fun text(value: String, size: Float, color: Int = Color.WHITE): TextView =
            TextView(this).apply { this.text = value; textSize = size; setTextColor(color); setPadding(0, 12, 0, 12) }

        root.addView(text("QORVEX ADB", 26f))
        root.addView(text("NATIVE COMPANION · PHASE 1", 11f, Color.LTGRAY))
        root.addView(text("Device: ${Build.MANUFACTURER} ${Build.MODEL}", 15f))
        root.addView(text("Android: ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})", 14f))
        status = text("Checking Shizuku…", 16f)
        root.addView(status)
        root.addView(Button(this).apply {
            this.text = "CHECK SHIZUKU"
            setOnClickListener { updateStatus() }
        })
        root.addView(Button(this).apply {
            this.text = "REQUEST SHIZUKU PERMISSION"
            setOnClickListener { requestShizukuPermission() }
        })
        root.addView(text("Phase 1 is read-only. No system settings are changed. Shizuku shell access is limited by Android and device firmware.", 12f, Color.GRAY))
        setContentView(root)
    }

    private fun requestShizukuPermission() {
        if (!Shizuku.pingBinder()) {
            status.text = "Shizuku is not running. Start Shizuku first."
            return
        }
        when {
            Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED ->
                status.text = "Permission already granted. Binder connected."
            Shizuku.shouldShowRequestPermissionRationale() ->
                Shizuku.requestPermission(requestCode)
            else -> Shizuku.requestPermission(requestCode)
        }
        updateStatus()
    }

    private fun updateStatus() {
        if (!::status.isInitialized) return
        status.text = when {
            !Shizuku.pingBinder() -> "Shizuku: NOT RUNNING / NOT DETECTED"
            Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED -> "Shizuku: CONNECTED · PERMISSION GRANTED"
            else -> "Shizuku: RUNNING · PERMISSION NOT GRANTED"
        }
    }

    override fun onDestroy() {
        Shizuku.removeRequestPermissionResultListener(permissionListener)
        Shizuku.removeBinderReceivedListener(binderReceived)
        Shizuku.removeBinderDeadListener(binderDead)
        super.onDestroy()
    }
}

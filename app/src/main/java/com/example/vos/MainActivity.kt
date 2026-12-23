package com.example.vos

import android.annotation.SuppressLint
import android.content.Intent
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.webViewClient = WebViewClient()
        webView.addJavascriptInterface(AppBridge(), "AndroidOS")

        webView.loadUrl("file:///android_asset/index.html")
        setContentView(webView)
    }

    inner class AppBridge {
        @JavascriptInterface
        fun launchApp(packageName: String) {
            val intent: Intent? = packageManager.getLaunchIntentForPackage(packageName)
            if (intent != null) {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                startActivity(intent)
            } else {
                runOnUiThread {
                    Toast.makeText(this@MainActivity, "App not installed on phone", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }
}

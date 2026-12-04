package com.hootbu.claudedashboard;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;

import androidx.core.splashscreen.SplashScreen;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {
    private static final long SPLASH_TIMEOUT_MS = 5000;
    private static final long READY_POLL_MS = 60;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean appReady = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen splashScreen = SplashScreen.installSplashScreen(this);
        long startedAt = SystemClock.uptimeMillis();
        registerPlugin(AlfiePlugin.class);
        super.onCreate(savedInstanceState);
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView webView, RenderProcessGoneDetail detail) {
                handler.post(() -> {
                    if (!isFinishing() && !isDestroyed()) recreate();
                });
                return true;
            }
        });
        splashScreen.setKeepOnScreenCondition(() -> {
            long elapsed = SystemClock.uptimeMillis() - startedAt;
            if (elapsed > SPLASH_TIMEOUT_MS) return false;
            if (elapsed < 1000) return true;
            return !appReady;
        });
        splashScreen.setOnExitAnimationListener(provider -> provider.getView()
            .animate()
            .alpha(0f)
            .setDuration(220)
            .withEndAction(provider::remove)
            .start());
        pollAppReady(startedAt);
    }

    private void pollAppReady(long startedAt) {
        if (isDestroyed() || SystemClock.uptimeMillis() - startedAt > SPLASH_TIMEOUT_MS) return;
        getBridge().getWebView().evaluateJavascript("document.documentElement.dataset.appReady === 'true'", value -> {
            if ("true".equals(value)) {
                appReady = true;
                return;
            }
            handler.postDelayed(() -> pollAppReady(startedAt), READY_POLL_MS);
        });
    }
}

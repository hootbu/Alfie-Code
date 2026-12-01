package com.hootbu.claudedashboard;

import android.os.Bundle;
import android.os.SystemClock;

import androidx.core.splashscreen.SplashScreen;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen splashScreen = SplashScreen.installSplashScreen(this);
        long startedAt = SystemClock.uptimeMillis();
        super.onCreate(savedInstanceState);
        splashScreen.setKeepOnScreenCondition(() -> {
            long elapsed = SystemClock.uptimeMillis() - startedAt;
            if (elapsed > 5000) return false;
            if (elapsed < 1000) return true;
            return getBridge() == null || getBridge().getWebView().getProgress() < 100;
        });
        splashScreen.setOnExitAnimationListener(provider -> provider.getView()
            .animate()
            .alpha(0f)
            .setDuration(220)
            .withEndAction(provider::remove)
            .start());
    }
}

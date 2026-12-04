package com.hootbu.claudedashboard;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.graphics.BitmapFactory;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;

import org.json.JSONObject;

import java.net.URLEncoder;
import java.util.concurrent.TimeUnit;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;

public class NotificationService extends Service {
    static final String EXTRA_SESSION_ID = "alfieSessionId";
    private static final String PREFS = "alfie_notification_service";
    private static final String CONNECTION_CHANNEL = "alfie_connection";
    private static final String MESSAGE_CHANNEL = "alfie_messages";
    private static final int FOREGROUND_ID = 7001;
    private static final long MIN_BACKOFF_MS = 2000;
    private static final long MAX_BACKOFF_MS = 60000;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final OkHttpClient client = new OkHttpClient.Builder()
        .pingInterval(30, TimeUnit.SECONDS)
        .build();
    private final Runnable reconnect = this::connect;
    private WebSocket socket;
    private String activeConfig;
    private long backoffMs = MIN_BACKOFF_MS;
    private int nextId = (int) (System.currentTimeMillis() % 100000);

    static void start(Context context, String serverUrl, String token, String deviceId) {
        prefs(context).edit()
            .putString("serverUrl", serverUrl)
            .putString("token", token)
            .putString("deviceId", deviceId)
            .apply();
        ContextCompat.startForegroundService(context, new Intent(context, NotificationService.class));
    }

    static void stop(Context context) {
        prefs(context).edit().clear().apply();
        context.stopService(new Intent(context, NotificationService.class));
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            NotificationChannel connection = new NotificationChannel(CONNECTION_CHANNEL, "Bağlantı", NotificationManager.IMPORTANCE_MIN);
            connection.setShowBadge(false);
            connection.setSound(null, null);
            manager.createNotificationChannel(connection);
            manager.createNotificationChannel(new NotificationChannel(MESSAGE_CHANNEL, "Bildirimler", NotificationManager.IMPORTANCE_HIGH));
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        Notification notification = new NotificationCompat.Builder(this, CONNECTION_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_notify)
            .setColor(0xFFD97757)
            .setContentTitle("Alfie bağlı")
            .setOngoing(true)
            .setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setContentIntent(openAppIntent(null, 0))
            .build();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(FOREGROUND_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING);
        } else {
            startForeground(FOREGROUND_ID, notification);
        }
        SharedPreferences prefs = prefs(this);
        String serverUrl = prefs.getString("serverUrl", null);
        String token = prefs.getString("token", null);
        String deviceId = prefs.getString("deviceId", null);
        if (serverUrl == null || token == null || deviceId == null) {
            stopSelf();
            return START_NOT_STICKY;
        }
        String config = serverUrl + "\n" + token + "\n" + deviceId;
        if (!config.equals(activeConfig) || socket == null) {
            activeConfig = config;
            backoffMs = MIN_BACKOFF_MS;
            connect();
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(reconnect);
        activeConfig = null;
        WebSocket current = socket;
        socket = null;
        if (current != null) current.close(1000, null);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void connect() {
        handler.removeCallbacks(reconnect);
        if (socket != null) socket.cancel();
        socket = null;
        SharedPreferences prefs = prefs(this);
        String serverUrl = prefs.getString("serverUrl", null);
        String token = prefs.getString("token", null);
        String deviceId = prefs.getString("deviceId", null);
        if (serverUrl == null || token == null || deviceId == null) return;
        String url;
        try {
            url = serverUrl.replaceFirst("^http", "ws").replaceAll("/+$", "")
                + "/desktop-notifications?token=" + URLEncoder.encode(token, "UTF-8");
        } catch (Exception e) {
            return;
        }
        socket = client.newWebSocket(new Request.Builder().url(url).build(), new WebSocketListener() {
            @Override
            public void onOpen(WebSocket webSocket, Response response) {
                try {
                    JSONObject register = new JSONObject();
                    register.put("type", "register");
                    register.put("deviceId", deviceId);
                    register.put("label", "Android");
                    register.put("platform", "android");
                    webSocket.send(register.toString());
                } catch (Exception ignored) {
                }
                handler.post(() -> {
                    if (webSocket == socket) backoffMs = MIN_BACKOFF_MS;
                });
            }

            @Override
            public void onMessage(WebSocket webSocket, String text) {
                try {
                    JSONObject message = new JSONObject(text);
                    JSONObject payload = message.optJSONObject("payload");
                    if ("notification".equals(message.optString("type")) && payload != null) {
                        handler.post(() -> show(payload));
                    }
                } catch (Exception ignored) {
                }
            }

            @Override
            public void onClosing(WebSocket webSocket, int code, String reason) {
                webSocket.close(1000, null);
            }

            @Override
            public void onClosed(WebSocket webSocket, int code, String reason) {
                handler.post(() -> scheduleReconnect(webSocket));
            }

            @Override
            public void onFailure(WebSocket webSocket, Throwable t, Response response) {
                boolean unauthorized = response != null && (response.code() == 401 || response.code() == 403);
                handler.post(() -> {
                    if (webSocket != socket) return;
                    if (unauthorized) {
                        stop(NotificationService.this);
                        return;
                    }
                    scheduleReconnect(webSocket);
                });
            }
        });
    }

    private void scheduleReconnect(WebSocket webSocket) {
        if (webSocket != socket || activeConfig == null) return;
        socket = null;
        handler.removeCallbacks(reconnect);
        handler.postDelayed(reconnect, backoffMs);
        backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
    }

    private void show(JSONObject payload) {
        AlfiePlugin plugin = AlfiePlugin.instance;
        try {
            if (plugin != null && plugin.deliverInForeground(JSObject.fromJSONObject(payload))) return;
        } catch (Exception ignored) {
        }
        JSONObject data = payload.optJSONObject("data");
        String sessionId = data != null && !data.isNull("sessionId") ? data.optString("sessionId", null) : null;
        String body = payload.optString("body", "");
        nextId += 1;
        Notification notification = new NotificationCompat.Builder(this, MESSAGE_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_notify)
            .setColor(0xFFD97757)
            .setLargeIcon(BitmapFactory.decodeResource(getResources(), R.drawable.ic_notify_large))
            .setContentTitle(payload.optString("title", "Alfie"))
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(openAppIntent(sessionId, nextId))
            .build();
        ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).notify(nextId, notification);
    }

    private PendingIntent openAppIntent(String sessionId, int requestCode) {
        Intent intent = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (sessionId != null && !sessionId.isEmpty()) intent.putExtra(EXTRA_SESSION_ID, sessionId);
        return PendingIntent.getActivity(this, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}

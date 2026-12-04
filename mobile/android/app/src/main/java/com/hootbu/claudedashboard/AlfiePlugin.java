package com.hootbu.claudedashboard;

import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;

@CapacitorPlugin(name = "Alfie")
public class AlfiePlugin extends Plugin {
    static volatile AlfiePlugin instance;
    private static volatile boolean foreground;

    @Override
    public void load() {
        instance = this;
        foreground = true;
        handleIntent(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        handleIntent(intent);
    }

    @Override
    protected void handleOnResume() {
        foreground = true;
    }

    @Override
    protected void handleOnPause() {
        foreground = false;
    }

    @Override
    protected void handleOnDestroy() {
        foreground = false;
        if (instance == this) instance = null;
    }

    @PluginMethod
    public void startNotificationService(PluginCall call) {
        String serverUrl = call.getString("serverUrl");
        String token = call.getString("token");
        String deviceId = call.getString("deviceId");
        if (serverUrl == null || token == null || deviceId == null) {
            call.reject("serverUrl, token and deviceId are required");
            return;
        }
        NotificationService.start(getContext(), serverUrl, token, deviceId);
        call.resolve();
    }

    @PluginMethod
    public void stopNotificationService(PluginCall call) {
        NotificationService.stop(getContext());
        call.resolve();
    }

    boolean deliverInForeground(JSObject payload) {
        if (!foreground || !hasListeners("notification")) return false;
        notifyListeners("notification", payload);
        return true;
    }

    private void handleIntent(Intent intent) {
        if (intent == null) return;
        String sessionId = intent.getStringExtra(NotificationService.EXTRA_SESSION_ID);
        if (sessionId != null) {
            intent.removeExtra(NotificationService.EXTRA_SESSION_ID);
            JSObject data = new JSObject();
            data.put("sessionId", sessionId);
            notifyListeners("notificationTap", data, true);
            return;
        }
        if (!Intent.ACTION_SEND.equals(intent.getAction())) return;
        intent.setAction(null);
        JSObject data = new JSObject();
        String text = intent.getStringExtra(Intent.EXTRA_TEXT);
        data.put("text", text == null ? "" : text);
        JSArray files = new JSArray();
        Uri uri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
        String type = intent.getType();
        if (uri != null && type != null && type.startsWith("image/")) {
            JSObject file = readFile(uri, type);
            if (file != null) files.put(file);
        }
        data.put("files", files);
        notifyListeners("share", data, true);
    }

    private JSObject readFile(Uri uri, String fallbackType) {
        ContentResolver resolver = getContext().getContentResolver();
        try (InputStream in = resolver.openInputStream(uri)) {
            if (in == null) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buffer = new byte[16384];
            int read;
            while ((read = in.read(buffer)) != -1) out.write(buffer, 0, read);
            String resolvedType = resolver.getType(uri);
            String type = resolvedType == null ? fallbackType : resolvedType;
            String name = displayName(resolver, uri);
            JSObject file = new JSObject();
            file.put("name", name == null ? "shared-image." + type.substring(type.indexOf('/') + 1) : name);
            file.put("type", type);
            file.put("data", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP));
            return file;
        } catch (Exception e) {
            return null;
        }
    }

    private String displayName(ContentResolver resolver, Uri uri) {
        try (Cursor cursor = resolver.query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (cursor != null && cursor.moveToFirst() && !cursor.isNull(0)) return cursor.getString(0);
        } catch (Exception ignored) {
        }
        return null;
    }
}

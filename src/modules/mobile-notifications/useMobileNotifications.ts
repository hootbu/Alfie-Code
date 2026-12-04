import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { authenticatedFetch } from '@/shared/api';
import { AUTH_TOKEN_REFRESHED_EVENT, getStoredAuthToken } from '@/shared/authToken';

type NotificationPayload = {
  title?: string;
  body?: string;
  data?: { sessionId?: string | null };
};

type LocalNotificationsPlugin = {
  requestPermissions: () => Promise<{ display: string }>;
  schedule: (options: {
    notifications: Array<{ id: number; title: string; body: string; largeIcon?: string; extra?: Record<string, unknown> }>;
  }) => Promise<unknown>;
  addListener: (
    event: 'localNotificationActionPerformed',
    callback: (action: { notification: { extra?: { sessionId?: string | null } } }) => void,
  ) => Promise<{ remove: () => void }> | { remove: () => void };
};

type PluginListenerHandle = { remove: () => void };

type AlfiePlugin = {
  startNotificationService: (options: { serverUrl: string; token: string; deviceId: string }) => Promise<void>;
  addListener: <T>(event: 'notification' | 'notificationTap', callback: (data: T) => void) => Promise<PluginListenerHandle>;
};

type CapacitorWindow = Window & {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: { LocalNotifications?: LocalNotificationsPlugin; Alfie?: AlfiePlugin };
  };
};

const DEVICE_ID_KEY = 'mobileNotificationDeviceId';
const RECONNECT_MS = 3000;

const readDeviceId = () => {
  const existing = localStorage.getItem(DEVICE_ID_KEY);
  if (existing) return existing;
  const created = `android-${crypto.randomUUID()}`;
  localStorage.setItem(DEVICE_ID_KEY, created);
  return created;
};

const currentSessionId = () => window.location.pathname.match(/\/session\/([^/]+)/)?.[1] ?? null;

export function useMobileNotifications() {
  const navigate = useNavigate();

  useEffect(() => {
    const plugins = (window as CapacitorWindow).Capacitor?.Plugins;
    const plugin = plugins?.LocalNotifications;
    if (!plugin) return;
    const alfie = plugins?.Alfie;

    const deviceId = readDeviceId();
    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let stopped = false;
    let nextId = Date.now() % 100000;

    const show = (payload: NotificationPayload) => {
      const sessionId = payload.data?.sessionId ?? null;
      if (document.visibilityState === 'visible' && sessionId && sessionId === currentSessionId()) return;
      nextId += 1;
      void plugin.schedule({
        notifications: [{ id: nextId, title: payload.title || 'Alfie', body: payload.body || '', largeIcon: 'ic_notify_large', extra: { sessionId } }],
      });
    };

    const connect = () => {
      const token = getStoredAuthToken();
      if (stopped || !token) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      socket = new WebSocket(`${protocol}//${window.location.host}/desktop-notifications?token=${encodeURIComponent(token)}`);
      socket.onopen = () => {
        socket?.send(JSON.stringify({ type: 'register', deviceId, label: 'Android', platform: 'android' }));
      };
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(String(event.data));
          if (message?.type === 'notification' && message.payload) show(message.payload as NotificationPayload);
        } catch {
          return;
        }
      };
      socket.onclose = () => {
        if (!stopped) reconnectTimer = window.setTimeout(connect, RECONNECT_MS);
      };
    };

    const startNative = () => {
      const token = getStoredAuthToken();
      if (stopped || !token || !alfie) return;
      void alfie.startNotificationService({ serverUrl: window.location.origin, token, deviceId });
    };

    const tapListener = plugin.addListener('localNotificationActionPerformed', (action) => {
      const sessionId = action.notification.extra?.sessionId;
      if (sessionId) navigate(`/session/${sessionId}`);
    });
    const nativeListeners = alfie
      ? [
          alfie.addListener<NotificationPayload>('notification', show),
          alfie.addListener<{ sessionId?: string }>('notificationTap', ({ sessionId }) => {
            if (sessionId) navigate(`/session/${sessionId}`);
          }),
        ]
      : [];
    if (alfie) window.addEventListener(AUTH_TOKEN_REFRESHED_EVENT, startNative);

    void plugin.requestPermissions().then(() => authenticatedFetch('/api/notifications/endpoints/current', {
      method: 'POST',
      body: JSON.stringify({ channel: 'desktop', endpointId: deviceId, label: 'Android', metadata: { platform: 'android' }, enabled: true }),
    })).finally(alfie ? startNative : connect);

    return () => {
      stopped = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      socket?.close();
      void Promise.resolve(tapListener).then((handle) => handle.remove());
      window.removeEventListener(AUTH_TOKEN_REFRESHED_EVENT, startNative);
      nativeListeners.forEach((listener) => void Promise.resolve(listener).then((handle) => handle.remove()));
    };
  }, [navigate]);
}

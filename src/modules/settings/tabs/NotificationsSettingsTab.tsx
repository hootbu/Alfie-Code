import { Bell, BellOff, BellRing, Loader2, Play, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import NotificationWebhookCard from '@/modules/settings/tabs/NotificationWebhookCard';
import { Button } from '@/shared/ui';
import { playChatCompletionSound } from '@/shared/utils';
import type { NotificationPreferencesState } from '@/shared/types';
import { cn } from '@/shared/utils';
import { MOBILE_CARD, MOBILE_PRIMARY_BUTTON, MOBILE_SECONDARY_BUTTON } from '@/modules/settings/utils/mobileClasses';

const cardClass = cn('space-y-4 rounded-lg border border-border bg-card p-4', MOBILE_CARD);
const toggleButtonBase = 'inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 max-md:w-full max-md:justify-center';
const enableButtonClass = cn(toggleButtonBase, 'md:bg-blue-600 md:text-white md:hover:bg-blue-700 md:dark:bg-blue-500 md:dark:hover:bg-blue-600', MOBILE_PRIMARY_BUTTON);
const disableButtonClass = cn(toggleButtonBase, 'md:bg-red-100 md:text-red-700 md:hover:bg-red-200 md:dark:bg-red-900/30 md:dark:text-red-400 md:dark:hover:bg-red-900/50', MOBILE_SECONDARY_BUTTON);
const enabledTextClass = 'text-sm md:text-green-600 md:dark:text-green-400 max-md:w-full max-md:text-center max-md:text-[13px] max-md:text-muted-foreground';
const checkboxRowClass = 'flex items-center gap-2 text-sm text-foreground max-md:min-h-[48px] max-md:gap-3 max-md:text-[15px]';
const checkboxClass = 'h-4 w-4 max-md:h-5 max-md:w-5 max-md:accent-foreground';
const cardTitleClass = 'font-medium text-foreground max-md:text-[15px] max-md:font-semibold';

type NotificationsSettingsTabProps = {
  notificationPreferences: NotificationPreferencesState;
  onNotificationPreferencesChange: (value: NotificationPreferencesState) => void;
  pushPermission: NotificationPermission | 'unsupported';
  isPushSubscribed: boolean;
  isPushLoading: boolean;
  onEnablePush: () => void;
  onDisablePush: () => void;
  isDesktop?: boolean;
  desktopNotifications?: {
    enabled: boolean;
    supported: boolean;
    connectedCount?: number;
    targetCount?: number;
    lastError?: string | null;
  } | null;
  onEnableDesktopNotifications?: () => void;
  onDisableDesktopNotifications?: () => void;
};

/** Rendered by Settings for the "notifications" tab, covering notification channels and events. */
export default function NotificationsSettingsTab({
  notificationPreferences,
  onNotificationPreferencesChange,
  pushPermission,
  isPushSubscribed,
  isPushLoading,
  onEnablePush,
  onDisablePush,
  isDesktop = false,
  desktopNotifications = null,
  onEnableDesktopNotifications,
  onDisableDesktopNotifications,
}: NotificationsSettingsTabProps) {
  const { t } = useTranslation('settings');

  const pushSupported = pushPermission !== 'unsupported';
  const pushDenied = pushPermission === 'denied';

  return (
    <div className="space-y-6 md:space-y-8 max-md:space-y-4">
      <div className="space-y-4 max-md:space-y-0">
        <div className="flex items-center gap-3 max-md:hidden">
          <Bell className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-medium text-foreground">{t('notifications.title')}</h3>
        </div>
        <p className="text-sm text-muted-foreground max-md:px-1 max-md:text-[13px]">{t('notifications.description')}</p>
      </div>

      {isDesktop ? (
        <div className={cardClass}>
          <h4 className={cardTitleClass}>
            {t('notifications.desktop.title', { defaultValue: 'Notify this desktop app' })}
          </h4>
          {desktopNotifications?.supported === false ? (
            <p className="text-sm text-muted-foreground">
              {t('notifications.desktop.unsupported', { defaultValue: 'Desktop notifications are not supported on this system.' })}
            </p>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-3 max-md:flex-col">
                <button
                  type="button"
                  onClick={() => {
                    if (desktopNotifications?.enabled) {
                      onDisableDesktopNotifications?.();
                    } else {
                      onEnableDesktopNotifications?.();
                    }
                  }}
                  className={desktopNotifications?.enabled ? disableButtonClass : enableButtonClass}
                >
                  {desktopNotifications?.enabled ? (
                    <BellOff className="h-4 w-4" />
                  ) : (
                    <BellRing className="h-4 w-4" />
                  )}
                  {desktopNotifications?.enabled
                    ? t('notifications.desktop.disable', { defaultValue: 'Disable desktop notifications' })
                    : t('notifications.desktop.enable', { defaultValue: 'Enable desktop notifications' })}
                </button>
                {desktopNotifications?.enabled && (
                  <span className={enabledTextClass}>
                    {t('notifications.desktop.enabled', { defaultValue: 'Desktop notifications are enabled' })}
                  </span>
                )}
              </div>
              {desktopNotifications?.lastError && (
                <p className="text-sm text-red-600 dark:text-red-400">{desktopNotifications.lastError}</p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className={cardClass}>
          <h4 className={cardTitleClass}>{t('notifications.webPush.title')}</h4>
          {!pushSupported ? (
            <p className="text-sm text-muted-foreground">{t('notifications.webPush.unsupported')}</p>
          ) : pushDenied ? (
            <p className="text-sm text-muted-foreground">{t('notifications.webPush.denied')}</p>
          ) : (
            <div className="flex items-center gap-3 max-md:flex-col">
              <button
                type="button"
                disabled={isPushLoading}
                onClick={() => {
                  if (isPushSubscribed) {
                    onDisablePush();
                  } else {
                    onEnablePush();
                  }
                }}
                className={isPushSubscribed ? disableButtonClass : enableButtonClass}
              >
                {isPushLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isPushSubscribed ? (
                  <BellOff className="h-4 w-4" />
                ) : (
                  <BellRing className="h-4 w-4" />
                )}
                {isPushLoading
                  ? t('notifications.webPush.loading')
                  : isPushSubscribed
                    ? t('notifications.webPush.disable')
                    : t('notifications.webPush.enable')}
              </button>
              {isPushSubscribed && (
                <span className={enabledTextClass}>
                  {t('notifications.webPush.enabled')}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      <div className={cardClass}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-blue-600 max-md:hidden" />
              <h4 className={cardTitleClass}>
                {t('notifications.sound.title', { defaultValue: 'Sound' })}
              </h4>
            </div>
            <p className="text-sm text-muted-foreground max-md:text-[13px]">
              {t('notifications.sound.description', {
                defaultValue: 'Play a short tone when a chat run finishes.',
              })}
            </p>
          </div>

          <label className="flex shrink-0 items-center gap-2 text-sm text-foreground max-md:min-h-[44px] max-md:gap-3 max-md:text-[15px]">
            <input
              type="checkbox"
              checked={notificationPreferences.channels.sound}
              onChange={(event) =>
                onNotificationPreferencesChange({
                  ...notificationPreferences,
                  channels: {
                    ...notificationPreferences.channels,
                    sound: event.target.checked,
                  },
                })
              }
              className={checkboxClass}
            />
            {t('notifications.sound.enabled', { defaultValue: 'Enabled' })}
          </label>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void playChatCompletionSound({ force: true });
          }}
          className={cn('max-md:w-full', MOBILE_SECONDARY_BUTTON)}
        >
          <Play className="h-4 w-4" />
          {t('notifications.sound.test', { defaultValue: 'Test sound' })}
        </Button>
      </div>

      <div className={cardClass}>
        <h4 className={cardTitleClass}>{t('notifications.events.title')}</h4>
        <div className="space-y-3 max-md:-my-1 max-md:space-y-0">
          <label className={checkboxRowClass}>
            <input
              type="checkbox"
              checked={notificationPreferences.events.actionRequired}
              onChange={(event) =>
                onNotificationPreferencesChange({
                  ...notificationPreferences,
                  events: {
                    ...notificationPreferences.events,
                    actionRequired: event.target.checked,
                  },
                })
              }
              className={checkboxClass}
            />
            {t('notifications.events.actionRequired')}
          </label>

          <label className={checkboxRowClass}>
            <input
              type="checkbox"
              checked={notificationPreferences.events.stop}
              onChange={(event) =>
                onNotificationPreferencesChange({
                  ...notificationPreferences,
                  events: {
                    ...notificationPreferences.events,
                    stop: event.target.checked,
                  },
                })
              }
              className={checkboxClass}
            />
            {t('notifications.events.stop')}
          </label>

          <label className={checkboxRowClass}>
            <input
              type="checkbox"
              checked={notificationPreferences.events.error}
              onChange={(event) =>
                onNotificationPreferencesChange({
                  ...notificationPreferences,
                  events: {
                    ...notificationPreferences.events,
                    error: event.target.checked,
                  },
                })
              }
              className={checkboxClass}
            />
            {t('notifications.events.error')}
          </label>
        </div>
      </div>

      <NotificationWebhookCard />
    </div>
  );
}

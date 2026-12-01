import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useWebSocket } from '@/shared/context/WebSocketContext';

/**
 * Rendered by WorkspaceHeader so that a lost chat connection is visible on
 * every tab: while the socket is down nothing typed into the chat can reach the
 * server. Shows nothing while connected or during the first handshake.
 */
export default function WorkspaceConnectionStatus() {
  const { t } = useTranslation();
  const { connectionStatus } = useWebSocket();
  const isDisconnected = connectionStatus === 'disconnected';
  // Names the chat connection, since the Shell tab shows its own socket's state.
  const description = t('status.chatConnectionLost');
  const [isLongDisconnect, setIsLongDisconnect] = useState(false);
  const [resumedAt, setResumedAt] = useState(0);

  useEffect(() => {
    const markResume = () => {
      if (document.visibilityState === 'visible') setResumedAt(Date.now());
    };
    document.addEventListener('visibilitychange', markResume);
    return () => document.removeEventListener('visibilitychange', markResume);
  }, []);

  useEffect(() => {
    if (!isDisconnected) {
      setIsLongDisconnect(false);
      return;
    }
    const graceMs = Math.max(2000, resumedAt + 8000 - Date.now());
    const timer = window.setTimeout(() => setIsLongDisconnect(true), graceMs);
    return () => window.clearTimeout(timer);
  }, [isDisconnected, resumedAt]);

  return (
    <>
      {/* Always mounted so screen readers announce the text when it appears (a
          region inserted together with its text is not reliably announced).
          Visually hidden and absolutely positioned, so while connected it takes
          no room and no flex gap from the title. */}
      <div role="status" aria-live="polite" className="sr-only">
        {isDisconnected ? description : null}
      </div>
      {isDisconnected && (
        // Hidden from screen readers, which get the live region above instead.
        // Between sm and xl the title box is capped at a third of a narrow
        // header, so the pill drops its label there and keeps the tooltip.
        <span
          aria-hidden="true"
          title={description}
          className="inline-flex flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300 max-md:hidden"
        >
          <WifiOff className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="sm:hidden xl:inline">{t('status.reconnecting')}</span>
        </span>
      )}
      {isLongDisconnect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-[60] flex justify-center px-4 md:hidden"
        >
          <span className="flex items-center gap-2.5 rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background">
            <span className="h-2 w-2 flex-shrink-0 animate-pulse rounded-full bg-[#d97757]" />
            {t('status.macConnectionLost', { defaultValue: 'Mac connection lost, reconnecting…' })}
          </span>
        </div>
      )}
    </>
  );
}

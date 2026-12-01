import { useTranslation } from 'react-i18next';
import { AlertTriangle, Clock, X } from 'lucide-react';

import type { ScheduledMessage } from '@/shared/types';

type ScheduledMessageListProps = {
  scheduledMessages: ScheduledMessage[];
  onCancel: (id: string) => void;
};

/**
 * Rendered by ChatComposer above the input, so a message waiting to be sent is
 * visible in the session it will be sent to — and can be called off.
 *
 * Failed ones are shown too: a message that did not go is exactly the thing a
 * user needs to know about, and the server records why. Dismissing one goes
 * through the same cancel endpoint, so it stays gone across reloads.
 */
export function ScheduledMessageList({ scheduledMessages, onCancel }: ScheduledMessageListProps) {
  const { t } = useTranslation('chat');
  const visible = scheduledMessages.filter(
    (message) => message.status === 'pending' || message.status === 'failed',
  );

  if (visible.length === 0) {
    return null;
  }

  return (
    <div className="mx-auto mb-2 flex chat-content-width flex-col gap-1.5 max-md:gap-2">
      {visible.map((message) => {
        const isFailed = message.status === 'failed';

        return (
          <div
            key={message.id}
            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs max-md:min-h-[56px] max-md:items-center max-md:gap-3 max-md:rounded-[20px] max-md:py-1.5 max-md:pl-4 max-md:pr-1.5 max-md:text-[15px] ${
              isFailed
                ? 'border-red-500/30 bg-red-500/10 max-md:border-red-500/20 max-md:bg-red-500/[0.06]'
                : 'border-border/60 bg-muted/40 max-md:border-foreground/[0.08] max-md:bg-card'
            }`}
          >
            {isFailed ? (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500 max-md:mt-0 max-md:h-[18px] max-md:w-[18px]" />
            ) : (
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground max-md:mt-0 max-md:h-[18px] max-md:w-[18px]" />
            )}
            <div className="min-w-0 flex-1 max-md:py-1.5">
              <p className="text-[11px] text-muted-foreground max-md:text-[13px]">
                {isFailed
                  ? t('schedule.failed', { reason: message.failureReason ?? '' })
                  : t('schedule.pending', { when: new Date(message.scheduledFor).toLocaleString() })}
              </p>
              <p className="mt-0.5 truncate text-foreground">{message.content}</p>
            </div>
            <button
              type="button"
              onClick={() => onCancel(message.id)}
              title={isFailed ? t('schedule.dismiss') : t('schedule.cancel')}
              aria-label={isFailed ? t('schedule.dismiss') : t('schedule.cancel')}
              className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-foreground/[0.06]"
            >
              <X className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

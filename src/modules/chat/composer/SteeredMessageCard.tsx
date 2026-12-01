import { useTranslation } from 'react-i18next';

import type { PendingSteer } from '@/shared/types';

type SteeredMessageCardProps = {
  steer: PendingSteer;
  /** The provider's display name, e.g. "Claude". */
  providerLabel: string;
};

/**
 * Rendered by chat's ChatComposer for a message sent into the running turn
 * that the agent has not read yet. There is no edit or delete: the message is
 * already in the agent's input. The card goes away when the agent reads it and
 * it appears in the transcript, where it was read.
 */
export default function SteeredMessageCard({ steer, providerLabel }: SteeredMessageCardProps) {
  const { t } = useTranslation('chat');
  const attachmentCount = steer.uploadedAttachments.length || steer.attachments.length;

  return (
    <div className="settings-content-enter mx-auto mb-2 chat-content-width rounded-xl rounded-t-none border border-primary/30 bg-primary/[0.06] px-3 py-2 max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card max-md:px-4 max-md:py-3">
      <div className="flex items-start gap-2.5">
        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-primary max-md:mt-[7px] max-md:h-2 max-md:w-2 max-md:bg-[#d97757]" aria-hidden />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-primary/80 max-md:flex-wrap max-md:gap-x-1 max-md:text-[13px] max-md:normal-case max-md:tracking-normal max-md:text-foreground">
            <span>{t('input.steer.label', { defaultValue: 'Steering' })}</span>
            <span className="normal-case text-muted-foreground/70 max-md:font-normal max-md:text-muted-foreground" role="status">
              · {steer.status === 'sending'
                ? t('input.steer.sending', { defaultValue: 'Sending…' })
                : t('input.steer.willRead', { provider: providerLabel, defaultValue: '{{provider}} reads it at its next tool call' })}
            </span>
          </div>
          <p className="mt-0.5 max-h-28 overflow-y-auto whitespace-pre-wrap break-words text-sm text-foreground/90 max-md:mt-1 max-md:text-[15px] max-md:leading-[22px] max-md:text-foreground">
            {steer.content}
          </p>
          {attachmentCount > 0 && (
            <p className="mt-0.5 text-xs text-muted-foreground max-md:mt-1 max-md:text-[13px]">
              {t('input.steer.attachments', { count: attachmentCount, defaultValue: '{{count}} files attached' })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

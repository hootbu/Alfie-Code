import { useTranslation } from 'react-i18next';
import { PencilIcon, XIcon } from 'lucide-react';

type QueuedMessageCardProps = {
  content: string;
  attachmentCount?: number;
  onEdit: () => void;
  onDelete: () => void;
};

/**
 * Rendered by chat's ChatComposer to show the message queued for a busy
 * session (every follow-up queued so far, joined), with edit and delete
 * actions before it is auto-sent.
 */
export default function QueuedMessageCard({
  content,
  attachmentCount = 0,
  onEdit,
  onDelete,
}: QueuedMessageCardProps) {
  const { t } = useTranslation('chat');

  return (
    <div className="settings-content-enter mx-auto mb-2 chat-content-width rounded-xl rounded-t-none border border-dashed border-primary/25 bg-primary/[0.04] px-3 py-2 max-md:rounded-[20px] max-md:border-solid max-md:border-foreground/[0.08] max-md:bg-card max-md:py-1.5 max-md:pl-4 max-md:pr-1.5">
      <div className="flex items-start gap-2.5">
        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60 max-md:mt-[17px] max-md:h-2 max-md:w-2 max-md:bg-muted-foreground/60" aria-hidden />

        <div className="min-w-0 flex-1 max-md:py-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-primary/70 max-md:flex-wrap max-md:gap-x-1 max-md:text-[13px] max-md:normal-case max-md:tracking-normal max-md:text-foreground">
            <span>{t('input.queue.label', { defaultValue: 'Queued' })}</span>
            <span className="normal-case text-muted-foreground/60 max-md:font-normal max-md:text-muted-foreground">
              · {t('input.queue.willSend', { defaultValue: 'Will send when this finishes' })}
            </span>
          </div>
          {/* Follow-ups queued while one waits are joined into this message, so
              it scrolls instead of clamping: everything that will be sent stays
              readable, with each follow-up on its own lines. Focusable, so it
              can also be scrolled from the keyboard. */}
          <p
            tabIndex={0}
            className="mt-0.5 max-h-28 overflow-y-auto whitespace-pre-wrap break-words rounded-sm text-sm text-foreground/90 max-md:mt-1 max-md:text-[15px] max-md:leading-[22px] max-md:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {content}
          </p>
          {attachmentCount > 0 && (
            <p className="mt-0.5 text-xs text-muted-foreground max-md:mt-1 max-md:text-[13px]">
              {t('input.steer.attachments', { count: attachmentCount })}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5 max-md:gap-0">
          <button
            type="button"
            onClick={onEdit}
            aria-label={t('input.queue.edit', { defaultValue: 'Edit queued message' })}
            title={t('input.queue.edit', { defaultValue: 'Edit queued message' })}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-foreground/[0.06]"
          >
            <PencilIcon className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={t('input.queue.delete', { defaultValue: 'Delete queued message' })}
            title={t('input.queue.delete', { defaultValue: 'Delete queued message' })}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0"
          >
            <XIcon className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

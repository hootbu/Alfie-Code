import * as React from 'react';

import { cn } from '@/shared/utils';
import type { QueueItemStatus } from '@/shared/types';

/* ─── Context ────────────────────────────────────────────────────── */

type QueueItemContextValue = {
  status: QueueItemStatus;
};

const QueueItemContext = React.createContext<QueueItemContextValue | null>(null);

function useQueueItem() {
  const ctx = React.useContext(QueueItemContext);
  if (!ctx) throw new Error('QueueItem sub-components must be used within <QueueItem>');
  return ctx;
}

/* ─── Queue ──────────────────────────────────────────────────────── */

/** Renders a tool's todo list as a progress queue; used by TodoList. */
export const Queue = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="queue"
      role="list"
      className={cn('space-y-0.5 max-md:space-y-0', className)}
      {...props}
    />
  ),
);
Queue.displayName = 'Queue';

/* ─── QueueItem ──────────────────────────────────────────────────── */

export type QueueItemProps = {
  status?: QueueItemStatus;
} & React.HTMLAttributes<HTMLDivElement>;

/** One row of Queue, used by TodoList. */
export const QueueItem = React.forwardRef<HTMLDivElement, QueueItemProps>(
  ({ status = 'pending', className, children, ...props }, ref) => {
    const value = React.useMemo(() => ({ status }), [status]);

    return (
      <QueueItemContext.Provider value={value}>
        <div
          ref={ref}
          data-slot="queue-item"
          data-status={status}
          role="listitem"
          className={cn('flex items-start gap-2 py-0.5 max-md:gap-3 max-md:py-1.5', className)}
          {...props}
        >
          {children}
        </div>
      </QueueItemContext.Provider>
    );
  },
);
QueueItem.displayName = 'QueueItem';

/* ─── QueueItemIndicator ─────────────────────────────────────────── */

/** Status dot of a QueueItem, used by TodoList. */
export const QueueItemIndicator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { status } = useQueueItem();

    return (
      <div
        ref={ref}
        data-slot="queue-item-indicator"
        aria-hidden="true"
        className={cn('mt-0.5 flex h-3.5 w-3.5 flex-shrink-0 items-center justify-center max-md:h-5 max-md:w-5', className)}
        {...props}
      >
        {status === 'completed' && (
          <svg className="h-3.5 w-3.5 text-green-500 dark:text-green-400 max-md:h-[18px] max-md:w-[18px] max-md:!text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
        {status === 'in_progress' && (
          <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500 dark:bg-blue-400 max-md:!bg-[#d97757]" />
        )}
        {status === 'pending' && (
          <svg className="h-3.5 w-3.5 text-muted-foreground/50 max-md:h-[18px] max-md:w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" strokeWidth={2} />
          </svg>
        )}
      </div>
    );
  },
);
QueueItemIndicator.displayName = 'QueueItemIndicator';

/* ─── QueueItemContent ───────────────────────────────────────────── */

/** Label of a QueueItem, used by TodoList. */
export const QueueItemContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const { status } = useQueueItem();

    return (
      <div
        ref={ref}
        data-slot="queue-item-content"
        className={cn(
          'min-w-0 flex-1 text-xs max-md:text-[15px] max-md:leading-snug',
          status === 'completed' && 'text-muted-foreground line-through',
          status === 'in_progress' && 'font-medium text-foreground',
          status === 'pending' && 'text-foreground',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
QueueItemContent.displayName = 'QueueItemContent';

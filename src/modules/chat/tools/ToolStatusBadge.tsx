import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/utils';
import type { ToolStatus } from '@/shared/types';


const STATUS_CONFIG: Record<ToolStatus, { label: string; className: string }> = {
  running: {
    label: 'Running',
    className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 max-md:!bg-foreground/[0.06] max-md:!text-foreground',
  },
  completed: {
    label: 'Completed',
    className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 max-md:!bg-foreground/[0.06] max-md:!text-muted-foreground',
  },
  error: {
    label: 'Error',
    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  },
  denied: {
    label: 'Denied',
    className: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 max-md:!bg-foreground/[0.06] max-md:!text-muted-foreground',
  },
};

type ToolStatusBadgeProps = {
  status: ToolStatus;
  className?: string;
};

/**
 * Used by chat's ToolRenderer, BashCommandDisplay and OneLineDisplay to label a
 * tool call's pending, running, error or denied state.
 */
export function ToolStatusBadge({ status, className }: ToolStatusBadgeProps) {
  const { t } = useTranslation();
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded px-1.5 py-px text-[10px] font-medium max-md:rounded-full max-md:px-2 max-md:py-0.5 max-md:text-[12px]',
        config.className,
        className,
      )}
    >
      {t(`chat:toolUi.status.${status}`, { defaultValue: config.label })}
    </span>
  );
}

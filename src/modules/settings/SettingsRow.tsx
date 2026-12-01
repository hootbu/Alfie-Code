import type { ReactNode } from 'react';

import { cn } from '@/shared/utils';

type SettingsRowProps = {
  label: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

/** Used by the settings module's appearance, browser-use and tasks tabs to lay out one labelled setting and its control. */
export default function SettingsRow({ label, description, children, className }: SettingsRowProps) {
  return (
    <div className={cn('flex items-center justify-between gap-4 px-4 py-4 max-md:min-h-[56px] max-md:gap-3 max-md:py-3', className)}>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-foreground max-md:text-[15px] max-md:font-normal">{label}</div>
        {description && (
          <div className="mt-0.5 text-sm text-muted-foreground max-md:text-[13px] max-md:leading-snug">{description}</div>
        )}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

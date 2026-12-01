import type { ReactNode } from 'react';

import { cn } from '@/shared/utils';
import { MOBILE_HEADING } from '@/modules/settings/utils/mobileClasses';

type SettingsSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

/** Used by the settings module's appearance, browser-use, git, tasks and voice tabs to title a block of settings. */
export default function SettingsSection({ title, description, children, className }: SettingsSectionProps) {
  return (
    <div className={cn('space-y-3 max-md:space-y-2', className)}>
      <div>
        <h3 className={cn('text-sm font-semibold uppercase tracking-wider text-muted-foreground', MOBILE_HEADING)}>
          {title}
        </h3>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground max-md:px-1 max-md:text-[13px] max-md:leading-snug">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

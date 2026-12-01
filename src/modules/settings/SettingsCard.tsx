import type { ReactNode } from 'react';

import { cn } from '@/shared/utils';
import { MOBILE_CARD } from '@/modules/settings/utils/mobileClasses';

type SettingsCardProps = {
  children: ReactNode;
  className?: string;
  divided?: boolean;
};

/** Used by the settings module's appearance, browser-use, git and tasks tabs to group related rows in a card. */
export default function SettingsCard({ children, className, divided }: SettingsCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card/50',
        MOBILE_CARD,
        divided && 'divide-y divide-border max-md:divide-foreground/[0.08]',
        className,
      )}
    >
      {children}
    </div>
  );
}

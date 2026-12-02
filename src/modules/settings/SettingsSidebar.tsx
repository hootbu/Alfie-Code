import { Bell, Bot, ChevronRight, GitBranch, Info, Key, ListChecks, Mic, MonitorPlay, Palette, Puzzle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/utils';
import type { SettingsMainTab } from '@/shared/types';

type SettingsSidebarProps = {
  activeTab: SettingsMainTab;
  onChange: (tab: SettingsMainTab) => void;
  isMobileListVisible: boolean;
};

type NavItem = {
  id: SettingsMainTab;
  labelKey: string;
  icon: typeof Bot;
};

const NAV_ITEMS: NavItem[] = [
  { id: 'agents', labelKey: 'mainTabs.agents', icon: Bot },
  { id: 'appearance', labelKey: 'mainTabs.appearance', icon: Palette },
  { id: 'git', labelKey: 'mainTabs.git', icon: GitBranch },
  { id: 'api', labelKey: 'mainTabs.apiTokens', icon: Key },
  { id: 'voice', labelKey: 'mainTabs.voice', icon: Mic },
  { id: 'tasks', labelKey: 'mainTabs.tasks', icon: ListChecks },
  { id: 'browser', labelKey: 'mainTabs.browser', icon: MonitorPlay },
  { id: 'plugins', labelKey: 'mainTabs.plugins', icon: Puzzle },
  { id: 'notifications', labelKey: 'mainTabs.notifications', icon: Bell },
  { id: 'about', labelKey: 'mainTabs.about', icon: Info },
];

const MOBILE_GROUPS: SettingsMainTab[][] = [
  ['agents', 'appearance', 'notifications', 'voice'],
  ['git', 'api', 'tasks', 'browser', 'plugins'],
  ['about'],
];

/** Rendered by Settings to switch between the settings dialog's main sections. */
export default function SettingsSidebar({ activeTab, onChange, isMobileListVisible }: SettingsSidebarProps) {
  const { t } = useTranslation('settings');

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-56 flex-shrink-0 border-r border-border bg-muted/30 md:flex md:flex-col">
        <nav className="flex flex-col gap-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onChange(item.id)}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground active:bg-accent/50',
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {t(item.labelKey)}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className={cn('min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-2 md:hidden land:!block land:w-[300px] land:flex-none land:space-y-3 land:pr-0', !isMobileListVisible && 'hidden')}>
        {MOBILE_GROUPS.map((group) => (
          <div key={group[0]} className="divide-y divide-foreground/[0.08] overflow-hidden rounded-[20px] bg-card">
            {group.map((id) => {
              const item = NAV_ITEMS.find((navItem) => navItem.id === id);
              if (!item) {
                return null;
              }
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChange(item.id)}
                  className={cn('flex min-h-[56px] w-full touch-manipulation items-center gap-4 px-4 text-left active:bg-foreground/[0.05] land:min-h-12', activeTab === item.id && 'land:bg-muted')}
                >
                  <Icon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate text-[15px] text-foreground">{t(item.labelKey)}</span>
                  <ChevronRight className="h-[18px] w-[18px] flex-shrink-0 text-muted-foreground/70" />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}

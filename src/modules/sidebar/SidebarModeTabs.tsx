import { Fragment } from 'react';
import { Activity, Archive, Folder, MessageSquare, MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TFunction } from 'i18next';

import { ActionMenu, Tooltip } from '@/shared/ui';
import { cn } from '@/shared/utils';
import type { SidebarSearchMode } from '@/shared/types';
import { useTabOverflow } from '@/modules/sidebar/hooks/useTabOverflow';

type ModeTab = {
  mode: SidebarSearchMode;
  /** The dropdown always shows this; the strip shows it only when `showLabel` is set. */
  label: string;
  icon: LucideIcon;
  showLabel: boolean;
};

type SidebarModeTabsProps = {
  searchMode: SidebarSearchMode;
  onSearchModeChange: (mode: SidebarSearchMode) => void;
  runningSessionsCount: number;
  finishedSessionsCount: number;
  t: TFunction;
};

/**
 * Used by SidebarHeader for the section strip above the search box, in both the
 * desktop and the mobile header.
 *
 * The sidebar is resizable, so the strip cannot assume it has room for all four
 * tabs: the ones that no longer fit move into a "…" dropdown at its right edge
 * instead of spilling out over the panel.
 */
export default function SidebarModeTabs({
  searchMode,
  onSearchModeChange,
  runningSessionsCount,
  finishedSessionsCount,
  t,
}: SidebarModeTabsProps) {
  const tabs: ModeTab[] = [
    { mode: 'projects', label: t('search.modeProjects'), icon: Folder, showLabel: true },
    { mode: 'conversations', label: t('search.modeConversations'), icon: MessageSquare, showLabel: true },
    { mode: 'running', label: t('search.runningTooltip', 'Running sessions'), icon: Activity, showLabel: false },
    { mode: 'archived', label: t('search.archiveOnlyTooltip', 'Archive only'), icon: Archive, showLabel: false },
  ];

  const activeIndex = tabs.findIndex((tab) => tab.mode === searchMode);
  const { rowRef, mirrorRef, visibleIndexes } = useTabOverflow(tabs.length, activeIndex);
  const hiddenTabs = tabs.filter((_, index) => !visibleIndexes.includes(index));
  const hasFinished = finishedSessionsCount > 0;
  const runningBadgeText = hasFinished
    ? `${finishedSessionsCount}/${finishedSessionsCount + runningSessionsCount}`
    : runningSessionsCount > 99 ? '99+' : String(runningSessionsCount);
  const moreLabel = t('search.modeMore', 'More');

  const renderTab = (tab: ModeTab, canGrow: boolean) => {
    const isActive = tab.mode === searchMode;
    const Icon = tab.icon;

    const button = (
      <button
        onClick={() => onSearchModeChange(tab.mode)}
        aria-pressed={isActive}
        aria-label={tab.showLabel ? undefined : tab.label}
        title={tab.showLabel ? undefined : tab.label}
        className={cn(
          'flex min-w-0 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-normal transition-all max-md:-mb-px max-md:h-10 max-md:rounded-none max-md:border-b-2 max-md:py-0 max-md:text-[15px] max-md:font-medium',
          tab.mode === 'archived' && 'px-2.5',
          tab.showLabel ? 'max-md:px-0' : 'max-md:h-11 max-md:w-11 max-md:px-0',
          canGrow && tab.showLabel && 'flex-1 max-md:flex-none',
          isActive
            ? 'bg-background text-foreground shadow-sm max-md:border-foreground max-md:bg-transparent max-md:shadow-none'
            : 'text-muted-foreground hover:text-foreground max-md:border-transparent',
          isActive && tab.mode === 'running' && 'ring-1 ring-emerald-500/15',
        )}
      >
        {tab.mode === 'running' ? (
          <span className="relative flex h-3 w-3 items-center justify-center max-md:h-5 max-md:w-5">
            <Activity className={cn('h-3 w-3 max-md:h-5 max-md:w-5', runningSessionsCount > 0 ? 'text-emerald-500' : hasFinished && 'text-amber-500')} />
            {(runningSessionsCount > 0 || hasFinished) && (
              <span className={cn('absolute -right-2.5 -top-2 flex h-3.5 min-w-3.5 items-center justify-center whitespace-nowrap rounded-full px-0.5 text-[8px] font-semibold max-md:h-4 max-md:min-w-4 max-md:px-1 max-md:text-[11px] leading-none shadow-sm ring-1 ring-background', hasFinished ? 'bg-amber-500 text-black' : 'bg-emerald-500 text-white')}>
                {runningBadgeText}
              </span>
            )}
          </span>
        ) : (
          <Icon className={cn('h-3 w-3', tab.showLabel ? 'max-md:hidden' : 'max-md:h-5 max-md:w-5')} />
        )}
        {tab.showLabel && <span className="truncate">{tab.label}</span>}
      </button>
    );

    // The labelled tabs say what they are; the icon-only ones need the tooltip.
    return tab.showLabel ? button : <Tooltip content={tab.label} position="top">{button}</Tooltip>;
  };

  const overflowTrigger = (
    <ActionMenu
      label={moreLabel}
      ariaLabel={moreLabel}
      icon={MoreHorizontal}
      iconOnly
      portal
      variant="ghost"
      size="sm"
      className="flex-none"
      triggerClassName="h-auto rounded-md px-2 py-1.5 text-muted-foreground hover:bg-transparent hover:text-foreground [&_svg]:size-3.5"
      items={hiddenTabs.map((tab) => ({
        key: tab.mode,
        label: tab.label,
        icon: tab.icon,
        onSelect: () => onSearchModeChange(tab.mode),
      }))}
    />
  );

  return (
    <div className="rounded-lg bg-muted/50 p-0.5 max-md:rounded-none max-md:border-b max-md:border-foreground/10 max-md:bg-transparent max-md:p-0 land:border-b-0">
      <div ref={rowRef} className="relative flex max-md:gap-6">
        {visibleIndexes.map((index) => (
          <Fragment key={tabs[index].mode}>
            {tabs[index].mode === 'running' && <span aria-hidden className="hidden flex-1 max-md:block" />}
            {renderTab(tabs[index], true)}
          </Fragment>
        ))}
        {hiddenTabs.length > 0 && overflowTrigger}

        {/*
          An off-layout copy of the whole strip. What to drop can only be decided
          from every tab's natural width, and a tab that has already been dropped
          is no longer in the row to measure. Clipped rather than merely hidden so
          it cannot widen an ancestor's scroll area.
        */}
        <div aria-hidden className="pointer-events-none invisible absolute inset-0 overflow-hidden">
          <div ref={mirrorRef} className="flex w-max">
            {tabs.map((tab) => (
              <div key={tab.mode} className="flex-none">{renderTab(tab, false)}</div>
            ))}
            <div className="flex-none">{overflowTrigger}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

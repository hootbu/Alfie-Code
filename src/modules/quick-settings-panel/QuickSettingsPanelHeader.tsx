import { Pin, PinOff, Settings2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type QuickSettingsPanelHeaderProps = {
  isPinned: boolean;
  // False on mobile, where the panel is always an overlay and the pin is hidden.
  canPin: boolean;
  onTogglePin: () => void;
  onClose: () => void;
};

/** Rendered by QuickSettingsPanelView as the drawer's title bar with the pin toggle and, while it is an overlay, a close button. */
export default function QuickSettingsPanelHeader({
  isPinned,
  canPin,
  onTogglePin,
  onClose,
}: QuickSettingsPanelHeaderProps) {
  const { t } = useTranslation('settings');
  const pinLabel = isPinned ? t('quickSettings.unpin') : t('quickSettings.pin');

  return (
    <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/40 p-4 max-md:flex-row-reverse max-md:justify-end max-md:gap-1 max-md:border-0 max-md:bg-background max-md:px-2 max-md:pb-2 max-md:pt-[calc(env(safe-area-inset-top)+0.5rem)]">
      <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground max-md:text-xl">
        <Settings2 className="h-5 w-5 text-muted-foreground max-md:hidden" />
        {t('quickSettings.title')}
      </h3>
      <div className="flex items-center gap-1">
        {canPin && (
          <button
            type="button"
            onClick={onTogglePin}
            aria-pressed={isPinned}
            aria-label={pinLabel}
            title={pinLabel}
            className={`rounded-md p-1.5 transition-colors hover:bg-accent ${isPinned ? 'text-foreground' : 'text-muted-foreground'}`}
          >
            {isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
          </button>
        )}
        {/* A docked panel is collapsed with the edge handle or unpinned, so the close button is overlay-only. */}
        {!isPinned && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('quickSettings.close')}
            title={t('quickSettings.close')}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:text-foreground max-md:hover:bg-transparent"
          >
            <X className="h-4 w-4 max-md:h-6 max-md:w-6" />
          </button>
        )}
      </div>
    </div>
  );
}

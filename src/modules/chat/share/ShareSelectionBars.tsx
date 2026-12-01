import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { CheckSquare, Share2, X } from 'lucide-react';

type ShareSelectionBarsProps = {
  selectedCount: number;
  onCancel: () => void;
  onSelectAll: () => void;
  onShare: () => void;
};

export default function ShareSelectionBars({ selectedCount, onCancel, onSelectAll, onShare }: ShareSelectionBarsProps) {
  const { t } = useTranslation('chat');

  return createPortal(
    <>
      <div className="pwa-header-safe fixed inset-x-0 top-0 z-[70] flex items-center gap-1 border-b border-foreground/[0.08] bg-background pb-1.5 pl-1 pr-2">
        <button type="button" onClick={onCancel} aria-label={t('share.cancel', { defaultValue: 'Cancel' })} className="flex h-11 w-11 items-center justify-center rounded-full text-foreground active:bg-foreground/10">
          <X className="h-[22px] w-[22px]" />
        </button>
        <span className="min-w-0 flex-1 truncate text-lg font-semibold text-foreground">
          {t('share.selectedCount', { count: selectedCount, defaultValue: '{{count}} selected' })}
        </span>
        <button type="button" onClick={onSelectAll} aria-label={t('share.selectAll', { defaultValue: 'Select all' })} className="flex h-11 w-11 items-center justify-center rounded-full text-foreground active:bg-foreground/10">
          <CheckSquare className="h-[22px] w-[22px]" />
        </button>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-[70] flex gap-2.5 bg-gradient-to-t from-background from-75% to-transparent px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
        <button type="button" onClick={onCancel} className="flex h-[52px] flex-1 items-center justify-center rounded-full bg-muted text-[15px] font-semibold text-foreground">
          {t('share.cancel', { defaultValue: 'Cancel' })}
        </button>
        <button
          type="button"
          onClick={onShare}
          disabled={selectedCount === 0}
          className="flex h-[52px] flex-[1.6] items-center justify-center gap-2 rounded-full bg-foreground text-[15px] font-semibold text-background disabled:opacity-50"
        >
          <Share2 className="h-[18px] w-[18px]" />
          {t('share.shareAsImage', { defaultValue: 'Share as image' })}
        </button>
      </div>
    </>,
    document.body,
  );
}

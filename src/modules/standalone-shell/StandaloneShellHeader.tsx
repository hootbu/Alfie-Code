import { useTranslation } from 'react-i18next';

type StandaloneShellHeaderProps = {
  title: string;
  isCompleted: boolean;
  onClose?: (() => void) | null;
};

/** Rendered by StandaloneShell's non-minimal layout to show the shell title, completion state and close button. */
export default function StandaloneShellHeader({
  title,
  isCompleted,
  onClose = null,
}: StandaloneShellHeaderProps) {
  const { t } = useTranslation();
  return (
    <div className="flex-shrink-0 border-b border-gray-700 bg-gray-800 px-4 py-2 max-md:border-foreground/[0.08] max-md:bg-background max-md:py-1 max-md:pr-1">
      <div className="flex items-center justify-between max-md:min-h-12 max-md:gap-2">
        <div className="flex items-center space-x-2 max-md:min-w-0 max-md:flex-1">
          <h3 className="text-sm font-medium text-gray-200 max-md:truncate max-md:text-[15px] max-md:font-semibold max-md:text-foreground">{title}</h3>
          {isCompleted && <span className="text-xs text-green-400 max-md:shrink-0 max-md:text-[13px] max-md:text-muted-foreground">{t('misc.completedBadge')}</span>}
        </div>

        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-white max-md:flex max-md:h-11 max-md:w-11 max-md:shrink-0 max-md:items-center max-md:justify-center max-md:rounded-full max-md:text-foreground max-md:active:bg-foreground/10" aria-label={t('misc.close')} title={t('misc.close')}>
            <svg className="h-4 w-4 max-md:h-5 max-md:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

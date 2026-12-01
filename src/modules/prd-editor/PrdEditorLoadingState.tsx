import { useTranslation } from 'react-i18next';

/** Rendered by PRDEditor inside the prd-editor module while an existing PRD's contents are still loading. */
export default function PrdEditorLoadingState() {
  const { t } = useTranslation('tasks');
  return (
    <div className="fixed inset-0 z-[200] md:flex md:items-center md:justify-center md:bg-black/50">
      <div className="flex h-full w-full items-center justify-center bg-white p-8 dark:bg-gray-900 md:h-auto md:w-auto md:rounded-lg max-md:bg-background dark:max-md:bg-background">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600 max-md:border-foreground" />
          <span className="text-gray-900 dark:text-white max-md:text-[15px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('prdEditor.loading')}</span>
        </div>
      </div>
    </div>
  );
}

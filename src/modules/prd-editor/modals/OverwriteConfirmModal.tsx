import { AlertTriangle, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type OverwriteConfirmModalProps = {
  isOpen: boolean;
  fileName: string;
  saving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Opened by PRDEditor inside the prd-editor module to confirm overwriting a PRD file that already exists. */
export default function OverwriteConfirmModal({
  isOpen,
  fileName,
  saving,
  onCancel,
  onConfirm,
}: OverwriteConfirmModalProps) {
  const { t } = useTranslation('tasks');

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 max-md:items-end max-md:p-0">
      <div className="fixed inset-0 bg-black/50" onClick={onCancel} />

      <div className="relative w-full max-w-md rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800 max-md:max-h-[92vh] max-md:max-w-none max-md:overflow-y-auto max-md:rounded-b-none max-md:rounded-t-[28px] max-md:border-0 max-md:bg-background max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-none dark:max-md:bg-background land:max-h-full land:max-w-[30rem] land:overflow-y-auto">
        <div className="p-6 max-md:px-5 max-md:pb-4 max-md:pt-6">
          <div className="mb-4 flex items-center">
            <div className="mr-3 rounded-full bg-yellow-100 p-2 dark:bg-yellow-900 max-md:hidden">
              <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white max-md:text-[17px]">{t('prdEditor.overwrite.title')}</h3>
          </div>

          <p className="mb-6 text-sm text-gray-600 dark:text-gray-400 max-md:text-[15px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">
            {t('prdEditor.overwrite.message', { fileName })}
          </p>

          <div className="flex justify-end gap-3 max-md:grid max-md:grid-cols-2 max-md:gap-2">
            <button
              onClick={onCancel}
              disabled={saving}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 max-md:h-11 max-md:rounded-full max-md:border-0 max-md:bg-muted max-md:text-[15px] max-md:font-semibold max-md:text-foreground dark:max-md:bg-muted dark:max-md:text-foreground"
            >
              {t('common:buttons.cancel')}
            </button>
            <button
              onClick={onConfirm}
              disabled={saving}
              className="flex items-center gap-2 rounded-md bg-yellow-600 px-4 py-2 text-sm text-white transition-colors hover:bg-yellow-700 disabled:opacity-50 max-md:h-11 max-md:justify-center max-md:rounded-full max-md:bg-foreground max-md:text-[15px] max-md:font-semibold max-md:text-background"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? t('prdEditor.saving') : t('prdEditor.overwrite.confirm')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

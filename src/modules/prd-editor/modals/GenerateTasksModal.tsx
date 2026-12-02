import { Sparkles, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const PRD_DOCS_URL =
  'https://github.com/eyaltoledano/claude-task-master/blob/main/docs/examples.md';

type GenerateTasksModalProps = {
  isOpen: boolean;
  fileName: string;
  onClose: () => void;
};

/** Opened by PrdEditorWorkspace inside the prd-editor module to explain how to turn the saved PRD into TaskMaster tasks. */
export default function GenerateTasksModal({
  isOpen,
  fileName,
  onClose,
}: GenerateTasksModalProps) {
  const { t } = useTranslation('tasks');

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm max-md:items-end max-md:p-0">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800 max-md:max-h-[92vh] max-md:max-w-none max-md:overflow-y-auto max-md:rounded-b-none max-md:rounded-t-[28px] max-md:border-0 max-md:bg-background max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-none dark:max-md:bg-background land:max-h-full land:max-w-[30rem] land:overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-gray-700 max-md:border-0 max-md:py-3 max-md:pl-5 max-md:pr-2">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/50 max-md:hidden">
              <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white max-md:text-[17px]">
              {t('prdEditor.generateModal.title')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:text-foreground max-md:active:bg-foreground/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 max-md:px-4 max-md:pb-4 max-md:pt-1">
          <div className="rounded-lg border border-purple-200 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-900/20 max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card dark:max-md:border-foreground/[0.08] dark:max-md:bg-card">
            <h4 className="mb-2 font-semibold text-purple-900 dark:text-purple-100 max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">
              {t('prdEditor.generateModal.askTitle')}
            </h4>
            <p className="mb-3 text-sm text-purple-800 dark:text-purple-200 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">
              {t('prdEditor.generateModal.askDescription')}
            </p>

            <div className="rounded border border-purple-200 bg-white p-3 dark:border-purple-700 dark:bg-gray-800 max-md:rounded-2xl max-md:border-0 max-md:bg-background dark:max-md:bg-background">
              <p className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">{t('prdEditor.generateModal.examplePrompt')}</p>
              <p className="font-mono text-xs text-gray-900 dark:text-white">
                {t('prdEditor.generateModal.exampleText', { fileName })}
              </p>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4 text-center dark:border-gray-700 max-md:border-0 max-md:pt-0">
            <a
              href={PRD_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm font-medium text-purple-600 underline hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 max-md:py-2 max-md:text-foreground dark:max-md:text-foreground"
            >
              {t('prdEditor.viewDocs')}
            </a>
          </div>

          <button
            onClick={onClose}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 max-md:h-11 max-md:rounded-full max-md:border-0 max-md:bg-foreground max-md:text-[15px] max-md:font-semibold max-md:text-background dark:max-md:bg-foreground dark:max-md:text-background"
          >
            {t('prdEditor.gotIt')}
          </button>
        </div>
      </div>
    </div>
  );
}

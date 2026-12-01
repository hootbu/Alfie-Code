import { FileText, Settings, Terminal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/utils';
import type { PrdFile } from '@/shared/types';

type TaskEmptyStateProps = {
  className?: string;
  hasTaskMasterDirectory: boolean;
  existingPrds: PrdFile[];
  onOpenSetupModal: () => void;
  onCreatePrd: () => void;
  onOpenPrd: (prd: PrdFile) => void;
};

/** Rendered by TaskBoard when the project has no tasks, offering the TaskMaster setup and PRD entry points. */
export default function TaskEmptyState({
  className = '',
  hasTaskMasterDirectory,
  existingPrds,
  onOpenSetupModal,
  onCreatePrd,
  onOpenPrd,
}: TaskEmptyStateProps) {
  const { t } = useTranslation('tasks');

  if (!hasTaskMasterDirectory) {
    return (
      <div className={cn('text-center py-12 max-md:py-6', className)}>
        <div className="mx-auto max-w-md">
          <div className="mb-4 text-blue-600 dark:text-blue-400 max-md:text-muted-foreground dark:max-md:text-muted-foreground">
            <Settings className="mx-auto mb-4 h-12 w-12" />
          </div>

          <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white max-md:text-[17px] max-md:text-foreground dark:max-md:text-foreground">{t('notConfigured.title')}</h3>
          <p className="mb-6 text-sm text-gray-600 dark:text-gray-400 max-md:text-[15px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('notConfigured.description')}</p>

          <div className="mb-6 rounded-lg bg-blue-50 p-4 text-left dark:bg-blue-950 max-md:border max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card max-md:p-4 dark:max-md:border-foreground/[0.08] dark:max-md:bg-card">
            <h4 className="mb-3 text-sm font-medium text-blue-900 dark:text-blue-100 max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">{t('notConfigured.whatIsTitle')}</h4>
            <div className="space-y-1 text-xs text-blue-800 dark:text-blue-200 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">
              <p>- {t('notConfigured.features.aiPowered')}</p>
              <p>- {t('notConfigured.features.prdTemplates')}</p>
              <p>- {t('notConfigured.features.dependencyTracking')}</p>
              <p>- {t('notConfigured.features.progressVisualization')}</p>
              <p>- {t('notConfigured.features.cliIntegration')}</p>
            </div>
          </div>

          <button
            onClick={onOpenSetupModal}
            className="mx-auto flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 max-md:h-11 max-md:rounded-full max-md:bg-foreground max-md:px-5 max-md:text-[15px] max-md:font-semibold max-md:text-background"
          >
            <Terminal className="h-4 w-4" />
            {t('notConfigured.initializeButton')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('text-center py-12 max-md:py-6', className)}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 text-left dark:border-blue-800 dark:from-blue-950/50 dark:to-indigo-950/50 max-md:border-0 max-md:bg-none max-md:p-0">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 max-md:hidden">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white max-md:text-[20px] max-md:text-foreground dark:max-md:text-foreground">{t('gettingStarted.title')}</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 max-md:text-[15px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('gettingStarted.subtitle')}</p>
            </div>
          </div>

          <div className="mb-4 space-y-3 max-md:space-y-2">
            <div className="rounded-lg border border-blue-100 bg-white p-3 dark:border-blue-800/50 dark:bg-gray-800/60 max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card max-md:p-4 dark:max-md:border-foreground/[0.08] dark:max-md:bg-card">
              <h4 className="mb-1 font-medium text-gray-900 dark:text-white max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">1. {t('gettingStarted.steps.createPRD.title')}</h4>
              <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">{t('gettingStarted.steps.createPRD.description')}</p>

              <button
                onClick={onCreatePrd}
                className="inline-flex items-center gap-2 rounded bg-purple-100 px-2 py-1 text-xs text-purple-700 hover:bg-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:hover:bg-purple-900/50 max-md:h-11 max-md:rounded-full max-md:bg-muted max-md:px-4 max-md:text-sm max-md:font-semibold max-md:text-foreground dark:max-md:bg-muted dark:max-md:text-foreground"
              >
                <FileText className="h-3 w-3" />
                {t('gettingStarted.steps.createPRD.addButton')}
              </button>

              {existingPrds.length > 0 && (
                <div className="mt-3 border-t border-gray-200 pt-3 dark:border-gray-700 max-md:border-foreground/[0.08] dark:max-md:border-foreground/[0.08]">
                  <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">{t('gettingStarted.steps.createPRD.existingPRDs')}</p>
                  <div className="flex flex-wrap gap-2">
                    {existingPrds.map((prd) => (
                      <button
                        key={prd.name}
                        onClick={() => onOpenPrd(prd)}
                        className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-1 text-xs text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 max-md:h-9 max-md:max-w-full max-md:rounded-full max-md:bg-muted max-md:px-3 max-md:text-[13px] max-md:text-foreground dark:max-md:bg-muted dark:max-md:text-foreground"
                      >
                        <FileText className="h-3 w-3" />
                        {prd.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-lg border border-blue-100 bg-white p-3 dark:border-blue-800/50 dark:bg-gray-800/60 max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card max-md:p-4 dark:max-md:border-foreground/[0.08] dark:max-md:bg-card">
              <h4 className="mb-1 font-medium text-gray-900 dark:text-white max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">2. {t('gettingStarted.steps.generateTasks.title')}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('gettingStarted.steps.generateTasks.description')}</p>
            </div>

            <div className="rounded-lg border border-blue-100 bg-white p-3 dark:border-blue-800/50 dark:bg-gray-800/60 max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card max-md:p-4 dark:max-md:border-foreground/[0.08] dark:max-md:bg-card">
              <h4 className="mb-1 font-medium text-gray-900 dark:text-white max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">3. {t('gettingStarted.steps.analyzeTasks.title')}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('gettingStarted.steps.analyzeTasks.description')}</p>
            </div>

            <div className="rounded-lg border border-blue-100 bg-white p-3 dark:border-blue-800/50 dark:bg-gray-800/60 max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card max-md:p-4 dark:max-md:border-foreground/[0.08] dark:max-md:bg-card">
              <h4 className="mb-1 font-medium text-gray-900 dark:text-white max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">4. {t('gettingStarted.steps.startBuilding.title')}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t('gettingStarted.steps.startBuilding.description')}</p>
            </div>
          </div>

          <button
            onClick={onCreatePrd}
            className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-700 max-md:h-11 max-md:rounded-full max-md:bg-foreground max-md:px-5 max-md:text-[15px] max-md:font-semibold max-md:text-background max-md:w-full max-md:justify-center"
          >
            <FileText className="h-4 w-4" />
            {t('buttons.addPRD')}
          </button>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('gettingStarted.tip')}</p>
      </div>
    </div>
  );
}

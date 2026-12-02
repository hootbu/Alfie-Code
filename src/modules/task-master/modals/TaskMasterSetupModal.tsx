import { useState } from 'react';
import { Plus, Terminal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/utils';
import { Shell } from '@/modules/shell';
import type { TaskMasterProject } from '@/shared/types';

type TaskMasterSetupModalProps = {
  isOpen: boolean;
  project: TaskMasterProject | null;
  onClose: () => void;
  onAfterClose?: (() => void) | null;
};

/** Rendered by TaskBoard and NextTaskBanner to run TaskMaster initialisation for a project in an embedded shell. */
export default function TaskMasterSetupModal({ isOpen, project, onClose, onAfterClose = null }: TaskMasterSetupModalProps) {
  const { t } = useTranslation('tasks');
  const [isTaskMasterComplete, setIsTaskMasterComplete] = useState(false);

  if (!isOpen || !project) {
    return null;
  }

  const closeModal = () => {
    onClose();
    setIsTaskMasterComplete(false);

    // Delay refresh slightly so the CLI has time to flush writes to disk.
    window.setTimeout(() => {
      onAfterClose?.();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-sm max-md:items-end max-md:p-0 max-md:pt-0">
      <div className="flex h-[600px] w-full max-w-4xl flex-col rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900 max-md:h-[85vh] max-md:max-h-[92vh] max-md:max-w-none max-md:rounded-b-none max-md:rounded-t-[28px] max-md:border-0 max-md:bg-background max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-none dark:max-md:bg-background land:max-h-full land:max-w-[30rem] land:overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700 max-md:gap-2 max-md:border-0 max-md:py-3 max-md:pl-5 max-md:pr-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 max-md:hidden">
              <Terminal className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white max-md:text-[17px]">{t('setupModal.title')}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-md:truncate max-md:text-[13px]">{t('setupModal.subtitle', { projectName: project.displayName })}</p>
            </div>
          </div>

          <button
            onClick={closeModal}
            className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:text-foreground max-md:active:bg-foreground/10 max-md:shrink-0"
            title={t('common:buttons.close')}
          >
            <Plus className="h-5 w-5 rotate-45" />
          </button>
        </div>

        <div className="flex-1 p-4 max-md:min-h-0 max-md:px-3 max-md:py-0">
          <div className="h-full overflow-hidden rounded-lg bg-black max-md:rounded-[20px]">
            <Shell
              selectedProject={project}
              selectedSession={null}
              initialCommand="npx task-master init"
              isPlainShell
              isActive
              onProcessComplete={(exitCode) => {
                if (exitCode === 0) {
                  setIsTaskMasterComplete(true);
                }
              }}
            />
          </div>
        </div>

        <div className="border-t border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50 max-md:border-0 max-md:bg-transparent dark:max-md:bg-transparent">
          <div className="flex items-center justify-between max-md:gap-3">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {isTaskMasterComplete ? (
                <span className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  {t('setupModal.completed')}
                </span>
              ) : (
                t('setupModal.willStart')
              )}
            </div>

            <button
              onClick={closeModal}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-colors max-md:h-11 max-md:shrink-0 max-md:rounded-full max-md:border-0 max-md:font-semibold',
                isTaskMasterComplete
                  ? 'bg-green-600 hover:bg-green-700 text-white max-md:bg-foreground max-md:text-background'
                  : 'text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 max-md:bg-muted max-md:text-foreground dark:max-md:bg-muted dark:max-md:text-foreground',
              )}
            >
              {isTaskMasterComplete ? t('setupModal.closeContinueButton') : t('setupModal.closeButton')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

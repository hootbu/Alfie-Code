import { ExternalLink, FileText, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type TaskHelpModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreatePrd: () => void;
};

type HelpStep = {
  index: number;
  title: string;
  description: string;
  accent: string;
};

/** Rendered by TaskBoard to walk through the PRD-to-tasks workflow. */
export default function TaskHelpModal({ isOpen, onClose, onCreatePrd }: TaskHelpModalProps) {
  const { t } = useTranslation('tasks');

  if (!isOpen) {
    return null;
  }

  const steps: HelpStep[] = [
    {
      index: 1,
      title: t('gettingStarted.steps.createPRD.title'),
      description: t('gettingStarted.steps.createPRD.description'),
      accent: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40',
    },
    {
      index: 2,
      title: t('gettingStarted.steps.generateTasks.title'),
      description: t('gettingStarted.steps.generateTasks.description'),
      accent: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40',
    },
    {
      index: 3,
      title: t('gettingStarted.steps.analyzeTasks.title'),
      description: t('gettingStarted.steps.analyzeTasks.description'),
      accent: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40',
    },
    {
      index: 4,
      title: t('gettingStarted.steps.startBuilding.title'),
      description: t('gettingStarted.steps.startBuilding.description'),
      accent: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm max-md:items-end max-md:p-0 max-md:pt-0">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900 max-md:flex max-md:max-h-[92vh] max-md:max-w-none max-md:flex-col max-md:rounded-b-none max-md:rounded-t-[28px] max-md:border-0 max-md:bg-background max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-none dark:max-md:bg-background land:max-h-full land:max-w-[30rem] land:overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-gray-700 max-md:gap-2 max-md:border-0 max-md:py-3 max-md:pl-5 max-md:pr-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 max-md:hidden">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white max-md:text-[17px]">{t('helpGuide.title')}</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('helpGuide.subtitle')}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:text-foreground max-md:active:bg-foreground/10 max-md:shrink-0"
            title={t('common:buttons.close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(90vh-120px)] space-y-4 overflow-y-auto p-6 max-md:max-h-none max-md:min-h-0 max-md:flex-1 max-md:space-y-2 max-md:px-4 max-md:pb-4 max-md:pt-1">
          {steps.map((step) => (
            <div key={step.index} className={`rounded-lg border p-4 ${step.accent} max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card dark:max-md:border-foreground/[0.08] dark:max-md:bg-card`}>
              <div className="flex gap-4">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white max-md:bg-foreground max-md:text-background">
                  {step.index}
                </div>
                <div>
                  <h4 className="mb-2 font-medium text-gray-900 dark:text-white">{step.title}</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{step.description}</p>

                  {step.index === 1 && (
                    <button
                      onClick={() => {
                        onCreatePrd();
                        onClose();
                      }}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-purple-100 px-3 py-1.5 text-sm text-purple-700 hover:bg-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:hover:bg-purple-900/50 max-md:h-11 max-md:rounded-full max-md:bg-muted max-md:px-4 max-md:font-semibold max-md:text-foreground dark:max-md:bg-muted dark:max-md:text-foreground"
                    >
                      <FileText className="h-4 w-4" />
                      {t('buttons.addPRD')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50 max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card dark:max-md:border-foreground/[0.08] dark:max-md:bg-card">
            <h4 className="mb-2 font-medium text-gray-900 dark:text-white">{t('helpGuide.proTips.title')}</h4>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>{t('helpGuide.proTips.search')}</li>
              <li>{t('helpGuide.proTips.views')}</li>
              <li>{t('helpGuide.proTips.filters')}</li>
              <li>{t('helpGuide.proTips.details')}</li>
            </ul>
          </div>

          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950/40 max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card dark:max-md:border-foreground/[0.08] dark:max-md:bg-card">
            <h4 className="mb-2 font-medium text-blue-900 dark:text-blue-100 max-md:text-foreground dark:max-md:text-foreground">{t('helpGuide.learnMore.title')}</h4>
            <p className="mb-3 text-sm text-blue-800 dark:text-blue-200 max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('helpGuide.learnMore.description')}</p>
            <a
              href="https://github.com/eyaltoledano/claude-task-master"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 max-md:h-11 max-md:rounded-full max-md:bg-foreground max-md:px-4 max-md:font-semibold max-md:text-background"
            >
              {t('helpGuide.learnMore.githubButton')}
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

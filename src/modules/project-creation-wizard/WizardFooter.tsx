import { Check, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui';
import type { WizardStep } from '@/shared/types';

type WizardFooterProps = {
  step: WizardStep;
  isCreating: boolean;
  isCloneWorkflow: boolean;
  onClose: () => void;
  onBack: () => void;
  onNext: () => void;
  onCreate: () => void;
};

/** Rendered by ProjectCreationWizard to provide its cancel, back, next and create actions. */
export default function WizardFooter({
  step,
  isCreating,
  isCloneWorkflow,
  onClose,
  onBack,
  onNext,
  onCreate,
}: WizardFooterProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between border-t border-gray-200 p-6 dark:border-gray-700 max-md:sticky max-md:bottom-0 max-md:gap-3 max-md:border-0 max-md:bg-background max-md:px-4 max-md:pb-[calc(env(safe-area-inset-bottom)+1rem)] max-md:pt-3 land:absolute land:bottom-auto land:right-3 land:top-[calc(env(safe-area-inset-top)+0.5rem)] land:gap-1.5 land:bg-transparent land:p-0">
      <Button
        variant="outline"
        onClick={step === 1 ? onClose : onBack}
        disabled={isCreating}
        className="max-md:h-12 max-md:flex-1 max-md:rounded-full max-md:border-0 max-md:bg-muted max-md:text-base max-md:font-semibold max-md:shadow-none land:h-11 land:flex-none land:px-5 land:text-sm"
      >
        {step === 1 ? (
          t('projectWizard.buttons.cancel')
        ) : (
          <>
            <ChevronLeft className="mr-1 h-4 w-4" />
            {t('projectWizard.buttons.back')}
          </>
        )}
      </Button>

      <Button
        onClick={step === 2 ? onCreate : onNext}
        disabled={isCreating}
        className="max-md:h-12 max-md:flex-1 max-md:rounded-full max-md:bg-foreground max-md:text-base max-md:font-semibold max-md:text-background max-md:shadow-none land:h-11 land:flex-none land:px-5 land:text-sm"
      >
        {isCreating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {isCloneWorkflow
              ? t('projectWizard.buttons.cloning', { defaultValue: 'Cloning...' })
              : t('projectWizard.buttons.creating')}
          </>
        ) : step === 2 ? (
          <>
            <Check className="mr-1 h-4 w-4" />
            {t('projectWizard.buttons.createProject')}
          </>
        ) : (
          <>
            {t('projectWizard.buttons.next')}
            <ChevronRight className="ml-1 h-4 w-4" />
          </>
        )}
      </Button>
    </div>
  );
}

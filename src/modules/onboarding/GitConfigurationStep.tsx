import { GitBranch, Mail, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

type GitConfigurationStepProps = {
  gitName: string;
  gitEmail: string;
  isSubmitting: boolean;
  onGitNameChange: (value: string) => void;
  onGitEmailChange: (value: string) => void;
};

/** Rendered by Onboarding as its first step, collecting the git identity used for commits. */
export default function GitConfigurationStep({
  gitName,
  gitEmail,
  isSubmitting,
  onGitNameChange,
  onGitEmailChange,
}: GitConfigurationStepProps) {
  const { t } = useTranslation('auth');
  return (
    <div className="space-y-5">
      <div className="text-center max-md:text-left">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-inset ring-primary/20 max-md:hidden">
          <GitBranch className="h-7 w-7 text-primary" />
        </div>
        <h2 className="font-serif text-xl font-bold max-md:font-sans max-md:font-semibold tracking-tight text-foreground">{t('onboarding.gitStepTitle')}</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground max-md:mx-0 max-md:text-[13px]">
          {t('onboarding.gitStepDescription')}
        </p>
      </div>

      <div className="space-y-4 land:grid land:grid-cols-2 land:gap-4 land:space-y-0">
        <div>
          <label htmlFor="gitName" className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground max-md:text-[13px] max-md:text-muted-foreground">
            <User className="h-4 w-4" />
            {t('onboarding.gitNameLabel')} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="gitName"
            value={gitName}
            onChange={(event) => onGitNameChange(event.target.value)}
            className="w-full rounded-xl border border-border bg-background/60 px-4 py-2.5 text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/60 hover:border-foreground/20 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 max-md:h-[52px] max-md:rounded-2xl max-md:border-0 max-md:bg-card max-md:text-base max-md:shadow-none max-md:focus:ring-1 max-md:focus:ring-foreground/20"
            placeholder={t('onboarding.gitNamePlaceholder')}
            required
            disabled={isSubmitting}
          />
          <p className="mt-1 text-xs text-muted-foreground max-md:mt-2 max-md:text-[13px]">{t('onboarding.gitNameHint')}</p>
        </div>

        <div>
          <label htmlFor="gitEmail" className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground max-md:text-[13px] max-md:text-muted-foreground">
            <Mail className="h-4 w-4" />
            {t('onboarding.gitEmailLabel')} <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="gitEmail"
            value={gitEmail}
            onChange={(event) => onGitEmailChange(event.target.value)}
            className="w-full rounded-xl border border-border bg-background/60 px-4 py-2.5 text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/60 hover:border-foreground/20 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 max-md:h-[52px] max-md:rounded-2xl max-md:border-0 max-md:bg-card max-md:text-base max-md:shadow-none max-md:focus:ring-1 max-md:focus:ring-foreground/20"
            placeholder={t('onboarding.gitEmailPlaceholder')}
            required
            disabled={isSubmitting}
          />
          <p className="mt-1 text-xs text-muted-foreground max-md:mt-2 max-md:text-[13px]">{t('onboarding.gitEmailHint')}</p>
        </div>
      </div>
    </div>
  );
}

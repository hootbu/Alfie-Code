import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useGitSettings } from '@/modules/settings/hooks/useGitSettings';
import { Button, Input } from '@/shared/ui';
import SettingsCard from '@/modules/settings/SettingsCard';
import SettingsSection from '@/modules/settings/SettingsSection';
import { MOBILE_INPUT, MOBILE_PRIMARY_BUTTON } from '@/modules/settings/utils/mobileClasses';
import { cn } from '@/shared/utils';

/** Rendered by Settings for the "git" tab, configuring the commit identity and git preferences. */
export default function GitSettingsTab() {
  const { t } = useTranslation('settings');
  const {
    gitName,
    setGitName,
    gitEmail,
    setGitEmail,
    isLoading,
    isSaving,
    saveStatus,
    saveGitConfig,
  } = useGitSettings();

  return (
    <div className="space-y-8 max-md:space-y-6">
      <SettingsSection
        title={t('git.title')}
        description={t('git.description')}
      >
        <SettingsCard className="p-4 max-md:p-5">
          <div className="space-y-4">
            <div>
              <label htmlFor="settings-git-name" className="mb-2 block text-sm font-medium text-foreground max-md:px-1 max-md:text-[13px] max-md:text-muted-foreground">
                {t('git.name.label')}
              </label>
              <Input
                id="settings-git-name"
                type="text"
                value={gitName}
                onChange={(event) => setGitName(event.target.value)}
                placeholder="John Doe"
                disabled={isLoading}
                className={cn('w-full', MOBILE_INPUT)}
              />
              <p className="mt-1 text-xs text-muted-foreground max-md:mt-2 max-md:px-1 max-md:text-[13px]">{t('git.name.help')}</p>
            </div>

            <div>
              <label htmlFor="settings-git-email" className="mb-2 block text-sm font-medium text-foreground max-md:px-1 max-md:text-[13px] max-md:text-muted-foreground">
                {t('git.email.label')}
              </label>
              <Input
                id="settings-git-email"
                type="email"
                value={gitEmail}
                onChange={(event) => setGitEmail(event.target.value)}
                placeholder="john@example.com"
                disabled={isLoading}
                className={cn('w-full', MOBILE_INPUT)}
              />
              <p className="mt-1 text-xs text-muted-foreground max-md:mt-2 max-md:px-1 max-md:text-[13px]">{t('git.email.help')}</p>
            </div>

            <div className="flex items-center gap-2 max-md:flex-col max-md:items-stretch max-md:pt-1">
              <Button
                onClick={saveGitConfig}
                disabled={isSaving || !gitName.trim() || !gitEmail.trim()}
                className={MOBILE_PRIMARY_BUTTON}
              >
                {isSaving ? t('git.actions.saving') : t('git.actions.save')}
              </Button>

              {saveStatus === 'success' && (
                <div className="flex items-center gap-2 text-sm md:text-green-600 md:dark:text-green-400 max-md:justify-center max-md:text-[13px] max-md:text-muted-foreground">
                  <Check className="h-4 w-4" />
                  {t('git.status.success')}
                </div>
              )}
            </div>
          </div>
        </SettingsCard>
      </SettingsSection>
    </div>
  );
}

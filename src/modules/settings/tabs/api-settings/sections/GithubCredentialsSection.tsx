import { Eye, EyeOff, Github, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, Input } from '@/shared/ui';
import type { GithubCredentialItem } from '@/shared/types';
import { MOBILE_CARD, MOBILE_INPUT, MOBILE_PRIMARY_BUTTON, MOBILE_SECONDARY_BUTTON } from '@/modules/settings/utils/mobileClasses';
import { cn } from '@/shared/utils';

type GithubCredentialsSectionProps = {
  githubCredentials: GithubCredentialItem[];
  showNewGithubForm: boolean;
  showNewTokenPlainText: boolean;
  newGithubName: string;
  newGithubToken: string;
  newGithubDescription: string;
  onShowNewGithubFormChange: (value: boolean) => void;
  onNewGithubNameChange: (value: string) => void;
  onNewGithubTokenChange: (value: string) => void;
  onNewGithubDescriptionChange: (value: string) => void;
  onToggleNewTokenVisibility: () => void;
  onCreateGithubCredential: () => void;
  onCancelCreateGithubCredential: () => void;
  onToggleGithubCredential: (credentialId: string, isActive: boolean) => void;
  onDeleteGithubCredential: (credentialId: string) => void;
};

/** Rendered by CredentialsSettingsTab to list, create and delete stored GitHub credentials. */
export default function GithubCredentialsSection({
  githubCredentials,
  showNewGithubForm,
  showNewTokenPlainText,
  newGithubName,
  newGithubToken,
  newGithubDescription,
  onShowNewGithubFormChange,
  onNewGithubNameChange,
  onNewGithubTokenChange,
  onNewGithubDescriptionChange,
  onToggleNewTokenVisibility,
  onCreateGithubCredential,
  onCancelCreateGithubCredential,
  onToggleGithubCredential,
  onDeleteGithubCredential,
}: GithubCredentialsSectionProps) {
  const { t } = useTranslation('settings');

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3 max-md:mb-2">
        <div className="flex min-w-0 items-center gap-2">
          <Github className="h-5 w-5 flex-shrink-0 max-md:hidden" />
          <h3 className="truncate text-lg font-semibold max-md:px-1 max-md:text-[17px]">{t('apiKeys.github.title')}</h3>
        </div>
        <Button size="sm" onClick={() => onShowNewGithubFormChange(!showNewGithubForm)} className="flex-shrink-0 max-md:h-10 max-md:rounded-full max-md:bg-foreground max-md:px-4 max-md:text-background max-md:shadow-none">
          <Plus className="mr-1 h-4 w-4" />
          {t('apiKeys.github.addButton')}
        </Button>
      </div>

      <p className="mb-4 text-sm text-muted-foreground max-md:px-1 max-md:text-[13px]">{t('apiKeys.github.descriptionAlt')}</p>

      {showNewGithubForm && (
        <div className={cn('mb-4 space-y-3 rounded-lg border bg-card p-4', MOBILE_CARD)}>
          <Input
            placeholder={t('apiKeys.github.form.namePlaceholder')}
            value={newGithubName}
            onChange={(event) => onNewGithubNameChange(event.target.value)}
            className={MOBILE_INPUT}
          />

          <div className="relative">
            <Input
              type={showNewTokenPlainText ? 'text' : 'password'}
              placeholder={t('apiKeys.github.form.tokenPlaceholder')}
              value={newGithubToken}
              onChange={(event) => onNewGithubTokenChange(event.target.value)}
              className={cn('pr-10', MOBILE_INPUT, 'max-md:pr-12')}
            />
            <button
              type="button"
              onClick={onToggleNewTokenVisibility}
              aria-label={showNewTokenPlainText ? t('common:misc.hideToken') : t('common:misc.showToken')}
              className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground max-md:right-1 max-md:top-1 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center"
            >
              {showNewTokenPlainText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Input
            placeholder={t('apiKeys.github.form.descriptionPlaceholder')}
            value={newGithubDescription}
            onChange={(event) => onNewGithubDescriptionChange(event.target.value)}
            className={MOBILE_INPUT}
          />

          <div className="flex gap-2">
            <Button onClick={onCreateGithubCredential} className={cn('max-md:flex-1', MOBILE_PRIMARY_BUTTON)}>{t('apiKeys.github.form.addButton')}</Button>
            <Button variant="outline" onClick={onCancelCreateGithubCredential} className={cn('max-md:flex-1', MOBILE_SECONDARY_BUTTON)}>
              {t('apiKeys.github.form.cancelButton')}
            </Button>
          </div>

          <a
            href="https://github.com/settings/tokens"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-xs text-primary hover:underline max-md:py-2 max-md:text-[13px] max-md:text-foreground max-md:underline"
          >
            {t('apiKeys.github.form.howToCreate')}
          </a>
        </div>
      )}

      <div className="space-y-2 max-md:space-y-3">
        {githubCredentials.length === 0 ? (
          <p className="text-sm italic text-muted-foreground max-md:px-1 max-md:text-[13px] max-md:not-italic">{t('apiKeys.github.empty')}</p>
        ) : (
          githubCredentials.map((credential) => (
            <div key={credential.id} className={cn('flex items-center justify-between rounded-lg border p-3 max-md:gap-3 max-md:p-4', MOBILE_CARD)}>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium max-md:text-[15px]">{credential.credential_name}</div>
                {credential.description && (
                  <div className="text-xs text-muted-foreground max-md:text-[13px]">{credential.description}</div>
                )}
                <div className="mt-1 text-xs text-muted-foreground max-md:text-[13px]">
                  {t('apiKeys.github.added')} {new Date(credential.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="flex flex-shrink-0 items-center gap-2 max-md:gap-1">
                <Button
                  size="sm"
                  variant={credential.is_active ? 'outline' : 'secondary'}
                  onClick={() => onToggleGithubCredential(credential.id, credential.is_active)}
                  className="max-md:h-9 max-md:rounded-full max-md:border-0 max-md:bg-muted max-md:shadow-none"
                >
                  {credential.is_active ? t('apiKeys.status.active') : t('apiKeys.status.inactive')}
                </Button>
                <Button size="sm" variant="ghost" className="max-md:h-11 max-md:w-11 max-md:rounded-full max-md:p-0" onClick={() => onDeleteGithubCredential(credential.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

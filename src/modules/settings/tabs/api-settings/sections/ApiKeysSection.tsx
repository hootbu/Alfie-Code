import { ExternalLink, Key, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, Input } from '@/shared/ui';
import type { ApiKeyItem } from '@/shared/types';
import { MOBILE_CARD, MOBILE_INPUT, MOBILE_PRIMARY_BUTTON, MOBILE_SECONDARY_BUTTON } from '@/modules/settings/utils/mobileClasses';
import { cn } from '@/shared/utils';

type ApiKeysSectionProps = {
  apiKeys: ApiKeyItem[];
  showNewKeyForm: boolean;
  newKeyName: string;
  onShowNewKeyFormChange: (value: boolean) => void;
  onNewKeyNameChange: (value: string) => void;
  onCreateApiKey: () => void;
  onCancelCreateApiKey: () => void;
  onToggleApiKey: (keyId: string, isActive: boolean) => void;
  onDeleteApiKey: (keyId: string) => void;
};

/** Rendered by CredentialsSettingsTab to list, create and revoke CloudCLI API keys. */
export default function ApiKeysSection({
  apiKeys,
  showNewKeyForm,
  newKeyName,
  onShowNewKeyFormChange,
  onNewKeyNameChange,
  onCreateApiKey,
  onCancelCreateApiKey,
  onToggleApiKey,
  onDeleteApiKey,
}: ApiKeysSectionProps) {
  const { t } = useTranslation('settings');

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3 max-md:mb-2">
        <div className="flex min-w-0 items-center gap-2">
          <Key className="h-5 w-5 flex-shrink-0 max-md:hidden" />
          <h3 className="truncate text-lg font-semibold max-md:px-1 max-md:text-[17px]">{t('apiKeys.title')}</h3>
        </div>
        <Button size="sm" onClick={() => onShowNewKeyFormChange(!showNewKeyForm)} className="flex-shrink-0 max-md:h-10 max-md:rounded-full max-md:bg-foreground max-md:px-4 max-md:text-background max-md:shadow-none">
          <Plus className="mr-1 h-4 w-4" />
          {t('apiKeys.newButton')}
        </Button>
      </div>

      <div className="mb-4">
        <p className="mb-2 text-sm text-muted-foreground max-md:px-1 max-md:text-[13px]">{t('apiKeys.description')}</p>
        <a
          href="/api-docs.html"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-primary hover:underline max-md:min-h-[44px] max-md:px-1 max-md:text-[15px] max-md:text-foreground max-md:underline"
        >
          {t('apiKeys.apiDocsLink')}
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {showNewKeyForm && (
        <div className={cn('mb-4 rounded-lg border bg-card p-4 max-md:space-y-3', MOBILE_CARD)}>
          <Input
            placeholder={t('apiKeys.form.placeholder')}
            value={newKeyName}
            onChange={(event) => onNewKeyNameChange(event.target.value)}
            className={cn('mb-2', MOBILE_INPUT)}
          />
          <div className="flex gap-2">
            <Button onClick={onCreateApiKey} className={cn('max-md:flex-1', MOBILE_PRIMARY_BUTTON)}>{t('apiKeys.form.createButton')}</Button>
            <Button variant="outline" onClick={onCancelCreateApiKey} className={cn('max-md:flex-1', MOBILE_SECONDARY_BUTTON)}>
              {t('apiKeys.form.cancelButton')}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-2 max-md:space-y-3">
        {apiKeys.length === 0 ? (
          <p className="text-sm italic text-muted-foreground max-md:px-1 max-md:text-[13px] max-md:not-italic">{t('apiKeys.empty')}</p>
        ) : (
          apiKeys.map((key) => (
            <div key={key.id} className={cn('flex items-center justify-between rounded-lg border p-3 max-md:gap-3 max-md:p-4', MOBILE_CARD)}>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium max-md:text-[15px]">{key.key_name}</div>
                <code className="block truncate text-xs text-muted-foreground">{key.api_key}</code>
                <div className="mt-1 text-xs text-muted-foreground max-md:text-[13px]">
                  {t('apiKeys.list.created')} {new Date(key.created_at).toLocaleDateString()}
                  {key.last_used
                    ? ` - ${t('apiKeys.list.lastUsed')} ${new Date(key.last_used).toLocaleDateString()}`
                    : ''}
                </div>
              </div>
              <div className="flex flex-shrink-0 items-center gap-2 max-md:gap-1">
                <Button
                  size="sm"
                  variant={key.is_active ? 'outline' : 'secondary'}
                  onClick={() => onToggleApiKey(key.id, key.is_active)}
                  className="max-md:h-9 max-md:rounded-full max-md:border-0 max-md:bg-muted max-md:shadow-none"
                >
                  {key.is_active ? t('apiKeys.status.active') : t('apiKeys.status.inactive')}
                </Button>
                <Button size="sm" variant="ghost" className="max-md:h-11 max-md:w-11 max-md:rounded-full max-md:p-0" onClick={() => onDeleteApiKey(key.id)}>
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

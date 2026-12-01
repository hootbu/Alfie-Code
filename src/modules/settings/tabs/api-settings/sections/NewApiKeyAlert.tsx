import { Check, Copy } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui';
import type { CreatedApiKey } from '@/shared/types';
import { MOBILE_CARD, MOBILE_SECONDARY_BUTTON } from '@/modules/settings/utils/mobileClasses';
import { cn } from '@/shared/utils';

type NewApiKeyAlertProps = {
  apiKey: CreatedApiKey;
  copiedKey: string | null;
  onCopy: (text: string, id: string) => void;
  onDismiss: () => void;
};

/** Rendered by CredentialsSettingsTab to show a freshly created API key once, before it is hidden. */
export default function NewApiKeyAlert({
  apiKey,
  copiedKey,
  onCopy,
  onDismiss,
}: NewApiKeyAlertProps) {
  const { t } = useTranslation('settings');

  return (
    <div className={cn('rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4 max-md:p-5', MOBILE_CARD)}>
      <h4 className="mb-2 font-semibold text-yellow-500 max-md:text-[15px] max-md:text-[#d97757]">{t('apiKeys.newKey.alertTitle')}</h4>
      <p className="mb-3 text-sm text-muted-foreground max-md:text-[13px]">{t('apiKeys.newKey.alertMessage')}</p>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 break-all rounded bg-background/50 px-3 py-2 font-mono text-sm max-md:rounded-xl max-md:bg-muted max-md:text-[13px]">
          {apiKey.apiKey}
        </code>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onCopy(apiKey.apiKey, 'new')}
          className="max-md:h-11 max-md:w-11 max-md:flex-shrink-0 max-md:rounded-full max-md:border-0 max-md:bg-muted max-md:p-0 max-md:shadow-none"
        >
          {copiedKey === 'new' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
      <Button size="sm" variant="ghost" className={cn('mt-3 max-md:w-full', MOBILE_SECONDARY_BUTTON)} onClick={onDismiss}>
        {t('apiKeys.newKey.iveSavedIt')}
      </Button>
    </div>
  );
}

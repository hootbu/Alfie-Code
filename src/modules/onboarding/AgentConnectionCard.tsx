import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { LLMProviderLogo } from '@/shared/ui';
import type { LLMProvider, ProviderAuthStatus } from '@/shared/types';

type AgentConnectionCardProps = {
  provider: LLMProvider;
  title: string;
  status: ProviderAuthStatus;
  connectedClassName: string;
  iconContainerClassName: string;
  loginButtonClassName: string;
  onLogin: () => void;
};

/** Rendered by onboarding's AgentConnectionsStep to show one CLI provider's connection state. */
export default function AgentConnectionCard({
  provider,
  title,
  status,
  connectedClassName,
  iconContainerClassName,
  loginButtonClassName,
  onLogin,
}: AgentConnectionCardProps) {
  const { t } = useTranslation('auth');
  const containerClassName = status.authenticated ? connectedClassName : 'border-border bg-card';

  const statusText = status.loading
    ? t('onboarding.checking')
    : status.authenticated
      ? status.email || t('onboarding.connected')
      : status.error || t('onboarding.notConnected');

  return (
    <div className={`rounded-xl border px-3 py-2.5 transition-colors ${containerClassName} max-md:flex max-md:min-h-[64px] max-md:flex-col max-md:justify-center max-md:rounded-[20px] max-md:border-0 max-md:bg-card max-md:px-4`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${iconContainerClassName} max-md:bg-muted`}>
            <LLMProviderLogo provider={provider} className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm font-medium text-foreground max-md:text-[15px]">
              {title}
              {status.authenticated && <Check className="h-3.5 w-3.5 flex-shrink-0 text-emerald-500 max-md:text-[#d97757]" />}
            </div>
            <div className="truncate text-xs text-muted-foreground max-md:text-[13px]" title={statusText}>{statusText}</div>
          </div>
        </div>

        {!status.authenticated && !status.loading && (
          <button
            onClick={onLogin}
            className={`${loginButtonClassName} flex-shrink-0 rounded-lg px-4 py-1.5 text-sm font-medium text-white transition-colors max-md:h-10 max-md:rounded-full max-md:bg-foreground max-md:font-semibold max-md:text-background`}
          >
            {t('onboarding.login')}
          </button>
        )}
      </div>
    </div>
  );
}

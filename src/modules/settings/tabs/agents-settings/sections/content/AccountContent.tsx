import { AlertTriangle, LogIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import ProviderCliVersion from '@/modules/settings/tabs/agents-settings/sections/content/ProviderCliVersion';
import { Badge, Button, LLMProviderLogo } from '@/shared/ui';
import type { AgentProvider, ProviderAuthStatus, ProviderAuthSubscriptionOverride } from '@/shared/types';
import { MOBILE_CARD, MOBILE_PRIMARY_BUTTON } from '@/modules/settings/utils/mobileClasses';
import { cn } from '@/shared/utils';

type AccountContentProps = {
  agent: AgentProvider;
  authStatus: ProviderAuthStatus;
  onLogin: () => void;
};

type AgentVisualConfig = {
  name: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  subtextClass: string;
  buttonClass: string;
  description?: string;
};

const agentConfig: Record<AgentProvider, AgentVisualConfig> = {
  claude: {
    name: 'Claude',
    bgClass: 'md:bg-blue-50 md:dark:bg-blue-900/20',
    borderClass: 'md:border-blue-200 md:dark:border-blue-800',
    textClass: 'md:text-blue-900 md:dark:text-blue-100',
    subtextClass: 'md:text-blue-700 md:dark:text-blue-300',
    buttonClass: 'md:bg-blue-600 md:hover:bg-blue-700 md:active:bg-blue-800',
  },
  cursor: {
    name: 'Cursor',
    bgClass: 'md:bg-purple-50 md:dark:bg-purple-900/20',
    borderClass: 'md:border-purple-200 md:dark:border-purple-800',
    textClass: 'md:text-purple-900 md:dark:text-purple-100',
    subtextClass: 'md:text-purple-700 md:dark:text-purple-300',
    buttonClass: 'md:bg-purple-600 md:hover:bg-purple-700 md:active:bg-purple-800',
  },
  codex: {
    name: 'Codex',
    bgClass: 'md:bg-muted/50',
    borderClass: 'md:border-gray-300 md:dark:border-gray-600',
    textClass: 'md:text-gray-900 md:dark:text-gray-100',
    subtextClass: 'md:text-gray-700 md:dark:text-gray-300',
    buttonClass: 'md:bg-gray-800 md:hover:bg-gray-900 md:active:bg-gray-950 md:dark:bg-gray-700 md:dark:hover:bg-gray-600 md:dark:active:bg-gray-500',
  },
  opencode: {
    name: 'OpenCode',
    description: 'OpenCode CLI assistant',
    bgClass: 'md:bg-zinc-50 md:dark:bg-zinc-900/20',
    borderClass: 'md:border-zinc-200 md:dark:border-zinc-700',
    textClass: 'md:text-zinc-900 md:dark:text-zinc-100',
    subtextClass: 'md:text-zinc-700 md:dark:text-zinc-300',
    buttonClass: 'md:bg-zinc-900 md:hover:bg-zinc-800 md:active:bg-zinc-950 md:dark:bg-zinc-700 md:dark:hover:bg-zinc-600',
  },
};

type SubscriptionOverrideNoticeProps = {
  override: ProviderAuthSubscriptionOverride;
};

// Issue #568: Claude Code prefers ANTHROPIC_API_KEY / ANTHROPIC_AUTH_TOKEN over
// the `claude /login` subscription and says nothing about it, so a subscriber
// who also has a key in the server env is billed pay-as-you-go without knowing.
// The server only reports the override while a usable login is really being
// bypassed, so this stays out of the way for key-only and login-only setups.
function SubscriptionOverrideNotice({ override }: SubscriptionOverrideNoticeProps) {
  const { t } = useTranslation('settings');
  const source = t(`agents.subscriptionOverride.source.${override.source}`);
  const description = override.subscriptionEmail
    ? t('agents.subscriptionOverride.descriptionWithEmail', {
      variable: override.variable,
      source,
      email: override.subscriptionEmail,
    })
    : t('agents.subscriptionOverride.description', { variable: override.variable, source });

  return (
    <div
      role="alert"
      data-testid="provider-auth-subscription-override"
      className="rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-900/30 max-md:rounded-2xl max-md:p-4"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1 text-sm text-amber-900 dark:text-amber-100">
          <div className="font-medium">{t('agents.subscriptionOverride.title')}</div>
          <p>{description}</p>
          <p>{t(`agents.subscriptionOverride.fix.${override.source}`, { variable: override.variable })}</p>
        </div>
      </div>
    </div>
  );
}

/** Rendered by AgentCategoryContentSection for the "account" category to show sign-in state for one provider. */
export default function AccountContent({ agent, authStatus, onLogin }: AccountContentProps) {
  const { t } = useTranslation('settings');
  const config = agentConfig[agent];

  return (
    <div className="space-y-6 max-md:space-y-4">
      <div className="mb-4 flex items-center gap-3 max-md:mb-0 max-md:px-1">
        <LLMProviderLogo provider={agent} className="h-6 w-6 flex-shrink-0" />
        <div className="min-w-0">
          <h3 className="text-lg font-medium text-foreground max-md:text-[17px] max-md:font-semibold">{config.name}</h3>
          <p className="text-sm text-muted-foreground max-md:text-[13px]">
            {t(`agents.account.${agent}.description`, {
              defaultValue: config.description || `${config.name} CLI assistant`,
            })}
          </p>
        </div>
      </div>

      <div className={cn(config.bgClass, 'border', config.borderClass, 'rounded-lg p-4 max-md:p-5', MOBILE_CARD)}>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className={`font-medium ${config.textClass} max-md:text-[15px]`}>
                {t('agents.connectionStatus')}
              </div>
              <div className={`text-sm ${config.subtextClass} max-md:text-[13px] max-md:text-muted-foreground max-md:break-words`}>
                {authStatus.loading ? (
                  t('agents.authStatus.checkingAuth')
                ) : authStatus.authenticated ? (
                  t('agents.authStatus.loggedInAs', {
                    email: authStatus.email || t('agents.authStatus.authenticatedUser'),
                  })
                ) : (
                  t('agents.authStatus.notConnected')
                )}
              </div>
            </div>
            <div>
              {authStatus.loading ? (
                <Badge variant="secondary" className="bg-muted max-md:rounded-full max-md:px-2.5 max-md:py-1 max-md:text-[12px]">
                  {t('agents.authStatus.checking')}
                </Badge>
              ) : authStatus.authenticated ? (
                <Badge variant="secondary" className="md:bg-green-100 md:text-green-800 md:dark:bg-green-900/30 md:dark:text-green-300 max-md:gap-1.5 max-md:rounded-full max-md:bg-muted max-md:px-2.5 max-md:py-1 max-md:text-[12px] max-md:text-foreground max-md:before:h-1.5 max-md:before:w-1.5 max-md:before:rounded-full max-md:before:bg-[#d97757]">
                  {t('agents.authStatus.connected')}
                </Badge>
              ) : (
                <Badge variant="secondary" className="md:bg-gray-100 md:text-gray-800 md:dark:bg-gray-800 md:dark:text-gray-300 max-md:rounded-full max-md:bg-muted max-md:px-2.5 max-md:py-1 max-md:text-[12px] max-md:text-muted-foreground">
                  {t('agents.authStatus.disconnected')}
                </Badge>
              )}
            </div>
          </div>

          {!authStatus.loading && authStatus.subscriptionOverride && (
            <SubscriptionOverrideNotice override={authStatus.subscriptionOverride} />
          )}
          <ProviderCliVersion
            key={agent}
            agent={agent}
            installedVersion={authStatus.installedVersion ?? null}
            textClass={config.textClass}
            subtextClass={config.subtextClass}
          />

          {authStatus.method !== 'api_key' && (
            <div className="border-t border-border/50 pt-4 max-md:border-foreground/[0.08]">
              <div className="flex items-center justify-between max-md:flex-col max-md:items-stretch max-md:gap-4">
                <div className="min-w-0">
                  <div className={`font-medium ${config.textClass} max-md:text-[15px]`}>
                    {authStatus.authenticated ? t('agents.login.reAuthenticate') : t('agents.login.title')}
                  </div>
                  <div className={`text-sm ${config.subtextClass} max-md:text-[13px] max-md:text-muted-foreground max-md:break-words`}>
                    {authStatus.authenticated
                      ? t('agents.login.reAuthDescription')
                      : t('agents.login.description', { agent: config.name })}
                  </div>
                </div>
                <Button
                  onClick={onLogin}
                  className={cn(config.buttonClass, 'md:text-white', MOBILE_PRIMARY_BUTTON)}
                  size="sm"
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  {authStatus.authenticated ? t('agents.login.reLoginButton') : t('agents.login.button')}
                </Button>
              </div>
            </div>
          )}

          {authStatus.error && (
            <div className="border-t border-border/50 pt-4 max-md:border-foreground/[0.08]">
              <div className="break-words text-sm text-red-600 dark:text-red-400">
                {t('agents.error', { error: authStatus.error })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

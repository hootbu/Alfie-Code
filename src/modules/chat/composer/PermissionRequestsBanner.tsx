import React from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldAlertIcon } from 'lucide-react';

import type { PendingPermissionRequest } from '@/shared/types';
import { buildClaudeToolPermissionEntry, formatToolInputForDisplay } from '@/modules/chat/utils/chatPermissions';
import { getClaudeSettings } from '@/modules/chat/utils/chatStorage';
import { getPermissionPanel, registerPermissionPanel } from '@/modules/chat/tools/configs/permissionPanelRegistry';
import { AskUserQuestionPanel } from '@/modules/chat/tools/InteractiveRenderers/AskUserQuestionPanel';
import { McpElicitationPanel } from '@/modules/chat/tools/InteractiveRenderers/McpElicitationPanel';
import { MCP_ELICITATION_TOOL_NAME } from '@/shared/constants';
import {
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationRequest,
  ConfirmationTitle,
} from '@/modules/chat/composer/Confirmation';

registerPermissionPanel('AskUserQuestion', AskUserQuestionPanel);
registerPermissionPanel(MCP_ELICITATION_TOOL_NAME, McpElicitationPanel);

type PermissionRequestsBannerProps = {
  pendingPermissionRequests: PendingPermissionRequest[];
  /** Name of the agent asking, shown in interactive panels such as the question panel. */
  providerLabel?: string;
  handlePermissionDecision: (
    requestIds: string | string[],
    decision: { allow?: boolean; message?: string; rememberEntry?: string | null; updatedInput?: unknown },
  ) => void;
  handleGrantToolPermission: (suggestion: { entry: string; toolName: string }) => { success: boolean };
};

/** Reads a string list from a request's context, or null when the context does not carry it. */
const readContextPatterns = (context: unknown, key: 'always' | 'patterns'): string[] | null => {
  const value = context && typeof context === 'object' ? (context as Record<string, unknown>)[key] : undefined;
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : null;
};

const PatternList = ({ patterns }: { patterns: string[] }) => (
  <span className="ml-1 inline-flex flex-wrap gap-1 align-middle">
    {patterns.map((pattern) => (
      <code key={pattern} className="break-all rounded bg-muted px-1 py-0.5 text-xs">{pattern}</code>
    ))}
  </span>
);

/**
 * Rendered by chat's ChatComposer above the input to surface pending tool
 * permission requests and their allow/deny/remember actions.
 *
 * A request whose context lists `always` patterns comes from a provider that
 * remembers approvals itself (OpenCode): "Always allow" answers just that
 * request with the provider's own always, and the patterns it covers are shown
 * beside it. Claude's requests instead build an allow rule here and save it in
 * the Claude settings.
 */
export default function PermissionRequestsBanner({
  pendingPermissionRequests,
  providerLabel,
  handlePermissionDecision,
  handleGrantToolPermission,
}: PermissionRequestsBannerProps) {
  const { t } = useTranslation();
  // Filter out plan tool requests — they are handled inline by PlanDisplay
  const filteredRequests = pendingPermissionRequests.filter(
    (r) => r.toolName !== 'ExitPlanMode' && r.toolName !== 'exit_plan_mode'
  );

  if (!filteredRequests.length) {
    return null;
  }

  return (
    <div className="mb-3 space-y-2">
      {filteredRequests.map((request) => {
        const CustomPanel = getPermissionPanel(request.toolName);
        if (CustomPanel) {
          return (
            <CustomPanel
              key={request.requestId}
              request={request}
              agentLabel={providerLabel}
              onDecision={handlePermissionDecision}
            />
          );
        }

        const rawInput = formatToolInputForDisplay(request.input);
        const alwaysPatterns = readContextPatterns(request.context, 'always');
        const requestedPatterns = readContextPatterns(request.context, 'patterns') ?? [];
        const permissionEntry = alwaysPatterns ? null : buildClaudeToolPermissionEntry(request.toolName, rawInput);
        const settings = getClaudeSettings();
        const alreadyAllowed = permissionEntry ? settings.allowedTools.includes(permissionEntry) : false;
        const rememberLabel = alreadyAllowed
          ? t('chat:permissionBanner.allowSaved', { defaultValue: 'Allow (saved)' })
          : t('chat:permissionBanner.allowRemember', { defaultValue: 'Allow & remember' });
        const matchingRequestIds = permissionEntry
          ? pendingPermissionRequests
              .filter(
                (item) =>
                  buildClaudeToolPermissionEntry(item.toolName, formatToolInputForDisplay(item.input)) === permissionEntry,
              )
              .map((item) => item.requestId)
          : [request.requestId];

        return (
          <Confirmation key={request.requestId} approval="pending" className="max-md:rounded-3xl max-md:border-foreground/[0.08] max-md:bg-card max-md:px-4 max-md:pb-2 max-md:pt-[18px] max-md:shadow-none land:grid land:grid-cols-[auto_minmax(0,1fr)] land:items-center land:gap-x-3 land:gap-y-2.5 land:pb-3 land:pl-4 land:pr-3 land:pt-3">
            <ConfirmationTitle className="flex items-start gap-3">
              <ShieldAlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground max-md:hidden" />
              <ConfirmationRequest>
                {/* One column beside the icon, so the detail lines stack under the title. */}
                <div className="min-w-0 flex-1">
                  <div>
                    <span className="font-medium text-foreground max-md:text-base max-md:font-semibold">{t('chat:permissionBanner.title', { defaultValue: 'Permission required' })}</span>
                    <span className="ml-2 text-muted-foreground max-md:hidden">
                      {t('chat:permissionBanner.tool', { defaultValue: 'Tool' })}: <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{request.toolName}</code>
                    </span>
                  </div>
                  {alwaysPatterns && requestedPatterns.length > 0 && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      <PatternList patterns={requestedPatterns} />
                    </div>
                  )}
                  {alwaysPatterns && alwaysPatterns.length > 0 && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      {t('chat:agentPrompts.alwaysAllowCovers', { defaultValue: 'Always allow covers' })}:
                      <PatternList patterns={alwaysPatterns} />
                    </div>
                  )}
                  {permissionEntry && (
                    <div className="mt-1 text-xs text-muted-foreground max-md:hidden">
                      {t('chat:permissionBanner.allowRule', { defaultValue: 'Allow rule' })}: <code className="rounded bg-muted px-1 py-0.5 text-xs">{permissionEntry}</code>
                    </div>
                  )}
                </div>
              </ConfirmationRequest>
            </ConfirmationTitle>

            {rawInput && (
              <pre className="mb-3.5 mt-2.5 hidden max-h-24 overflow-hidden whitespace-pre-wrap break-all rounded-xl bg-background px-3 py-2.5 font-mono text-[13px] leading-snug text-foreground max-md:block land:my-0 land:max-h-16 land:overflow-y-auto">
                {rawInput}
              </pre>
            )}

            {rawInput && (
              <details className="mt-2 max-md:hidden">
                <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">
                  {t('chat:permissionBanner.viewInput', { defaultValue: 'View tool input' })}
                </summary>
                <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-md border bg-muted/50 p-2 text-xs text-muted-foreground">
                  {rawInput}
                </pre>
              </details>
            )}

            <ConfirmationActions className="max-md:grid max-md:w-full max-md:grid-cols-[1fr_1.4fr] land:col-span-2 land:grid-cols-[minmax(0,1fr)_140px_180px]">
              <ConfirmationAction
                variant="outline"
                onClick={() => handlePermissionDecision(request.requestId, { allow: false, message: t('chat:misc.userDeniedTool') })}
                className="h-8 px-3 text-sm max-md:h-12 max-md:rounded-full max-md:border-0 max-md:bg-muted max-md:text-[15px] max-md:font-semibold land:h-11"
              >
                {t('chat:permissionBanner.deny', { defaultValue: 'Deny' })}
              </ConfirmationAction>
              {alwaysPatterns ? (
                <ConfirmationAction
                  variant="outline"
                  onClick={() => handlePermissionDecision(request.requestId, { allow: true, rememberEntry: 'always' })}
                  className="h-8 px-3 text-sm max-md:order-last max-md:col-span-2 max-md:h-11 max-md:rounded-full max-md:border-0 max-md:bg-transparent max-md:text-sm max-md:font-medium max-md:text-muted-foreground land:order-first land:col-span-1"
                >
                  {t('chat:agentPrompts.alwaysAllow', { defaultValue: 'Always allow' })}
                </ConfirmationAction>
              ) : (
                <ConfirmationAction
                  variant="outline"
                  onClick={() => {
                    if (permissionEntry && !alreadyAllowed) {
                      handleGrantToolPermission({ entry: permissionEntry, toolName: request.toolName });
                    }
                    handlePermissionDecision(matchingRequestIds, { allow: true, rememberEntry: permissionEntry });
                  }}
                  disabled={!permissionEntry}
                  className="h-8 px-3 text-sm max-md:order-last max-md:col-span-2 max-md:h-11 max-md:rounded-full max-md:border-0 max-md:bg-transparent max-md:text-sm max-md:font-medium max-md:text-muted-foreground land:order-first land:col-span-1"
                >
                  {rememberLabel}
                </ConfirmationAction>
              )}
              <ConfirmationAction
                variant="default"
                onClick={() => handlePermissionDecision(request.requestId, { allow: true })}
                className="h-8 px-3 text-sm max-md:h-12 max-md:rounded-full max-md:!bg-foreground max-md:text-[15px] max-md:font-semibold max-md:!text-background land:h-11"
              >
                {t('chat:permissionBanner.allowOnce', { defaultValue: 'Allow once' })}
              </ConfirmationAction>
            </ConfirmationActions>
          </Confirmation>
        );
      })}
    </div>
  );
}

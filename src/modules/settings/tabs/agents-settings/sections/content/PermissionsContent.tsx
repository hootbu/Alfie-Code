import { useState } from 'react';
import { AlertTriangle, Plus, Shield, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import ClaudeSettingsFileRules from '@/modules/settings/tabs/agents-settings/sections/content/ClaudeSettingsFileRules';
import { Button, Input } from '@/shared/ui';
import type { CodexPermissionMode } from '@/shared/types';
import { MOBILE_CARD, MOBILE_INPUT, MOBILE_PRIMARY_BUTTON } from '@/modules/settings/utils/mobileClasses';
import { cn } from '@/shared/utils';

const sectionHeadingClass = 'text-lg font-medium text-foreground max-md:px-1 max-md:text-[17px] max-md:font-semibold';
const sectionDescriptionClass = 'text-sm text-muted-foreground max-md:px-1 max-md:text-[13px]';
const mobileListRowClass = 'max-md:min-h-[56px] max-md:gap-2 max-md:rounded-2xl max-md:border-0 max-md:bg-card max-md:py-1 max-md:pl-4 max-md:pr-1';
const mobileRemoveButtonClass = 'max-md:h-11 max-md:w-11 max-md:flex-shrink-0 max-md:rounded-full max-md:p-0 max-md:text-muted-foreground';
const mobileChipClass = 'max-md:h-9 max-md:rounded-full max-md:border-0 max-md:bg-card max-md:px-3.5 max-md:text-[13px] max-md:shadow-none';
const mobileExamplesClass = 'max-md:rounded-[20px] max-md:border-0 max-md:bg-card max-md:p-5';
const mobileCodeClass = 'max-md:bg-muted max-md:text-foreground';
const mobileModeCardClass = 'max-md:rounded-[20px] max-md:bg-card max-md:p-4';

const COMMON_CLAUDE_TOOLS = [
  'Bash(git log:*)',
  'Bash(git diff:*)',
  'Bash(git status:*)',
  'Write',
  'Read',
  'Edit',
  'Glob',
  'Grep',
  'MultiEdit',
  'Task',
  'TodoWrite',
  'TodoRead',
  'WebFetch',
  'WebSearch',
];

const COMMON_CURSOR_COMMANDS = [
  'Shell(ls)',
  'Shell(mkdir)',
  'Shell(cd)',
  'Shell(cat)',
  'Shell(echo)',
  'Shell(git status)',
  'Shell(git diff)',
  'Shell(git log)',
  'Shell(npm install)',
  'Shell(npm run)',
  'Shell(python)',
  'Shell(node)',
];

const addUnique = (items: string[], value: string): string[] => {
  const normalizedValue = value.trim();
  if (!normalizedValue || items.includes(normalizedValue)) {
    return items;
  }

  return [...items, normalizedValue];
};

const removeValue = (items: string[], value: string): string[] => (
  items.filter((item) => item !== value)
);

type ClaudePermissionsProps = {
  agent: 'claude';
  skipPermissions: boolean;
  onSkipPermissionsChange: (value: boolean) => void;
  allowedTools: string[];
  onAllowedToolsChange: (value: string[]) => void;
  disallowedTools: string[];
  onDisallowedToolsChange: (value: string[]) => void;
};

function ClaudePermissions({
  skipPermissions,
  onSkipPermissionsChange,
  allowedTools,
  onAllowedToolsChange,
  disallowedTools,
  onDisallowedToolsChange,
}: Omit<ClaudePermissionsProps, 'agent'>) {
  const { t } = useTranslation('settings');
  const [newAllowedTool, setNewAllowedTool] = useState('');
  const [newDisallowedTool, setNewDisallowedTool] = useState('');

  const handleAddAllowedTool = (tool: string) => {
    const updated = addUnique(allowedTools, tool);
    if (updated.length === allowedTools.length) {
      return;
    }

    onAllowedToolsChange(updated);
    setNewAllowedTool('');
  };

  const handleAddDisallowedTool = (tool: string) => {
    const updated = addUnique(disallowedTools, tool);
    if (updated.length === disallowedTools.length) {
      return;
    }

    onDisallowedToolsChange(updated);
    setNewDisallowedTool('');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-500 max-md:hidden" />
          <h3 className={sectionHeadingClass}>{t('permissions.title')}</h3>
        </div>
        <div className={cn('rounded-lg p-4 md:border md:border-orange-200 md:bg-orange-50 md:dark:border-orange-800 md:dark:bg-orange-900/20', MOBILE_CARD)}>
          <label className="flex items-center gap-3 max-md:gap-4">
            <input
              type="checkbox"
              checked={skipPermissions}
              onChange={(event) => onSkipPermissionsChange(event.target.checked)}
              className="h-4 w-4 flex-shrink-0 rounded border-input bg-card text-primary focus:ring-2 focus:ring-primary max-md:h-5 max-md:w-5 max-md:accent-foreground"
            />
            <div>
              <div className="font-medium md:text-orange-900 md:dark:text-orange-100 max-md:text-[15px] max-md:text-foreground">
                {t('permissions.skipPermissions.label')}
              </div>
              <div className="text-sm md:text-orange-700 md:dark:text-orange-300 max-md:text-[13px] max-md:text-muted-foreground">
                {t('permissions.skipPermissions.claudeDescription')}
              </div>
            </div>
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-green-500 max-md:hidden" />
          <h3 className={sectionHeadingClass}>{t('permissions.allowedTools.title')}</h3>
        </div>
        <p className={sectionDescriptionClass}>{t('permissions.allowedTools.description')}</p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={newAllowedTool}
            onChange={(event) => setNewAllowedTool(event.target.value)}
            placeholder={t('permissions.allowedTools.placeholder')}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddAllowedTool(newAllowedTool);
              }
            }}
            className={cn('h-10 flex-1', MOBILE_INPUT)}
          />
          <Button
            onClick={() => handleAddAllowedTool(newAllowedTool)}
            disabled={!newAllowedTool.trim()}
            size="sm"
            className={cn('h-10 px-4', MOBILE_PRIMARY_BUTTON)}
          >
            <Plus className="mr-2 h-4 w-4 sm:mr-0" />
            <span className="sm:hidden">{t('permissions.actions.add')}</span>
          </Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground max-md:px-1 max-md:text-[13px]">
            {t('permissions.allowedTools.quickAdd')}
          </p>
          <div className="flex flex-wrap gap-2">
            {COMMON_CLAUDE_TOOLS.map((tool) => (
              <Button
                key={tool}
                variant="outline"
                size="sm"
                onClick={() => handleAddAllowedTool(tool)}
                disabled={allowedTools.includes(tool)}
                className={cn('h-8 text-xs', mobileChipClass)}
              >
                {tool}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {allowedTools.map((tool) => (
            <div key={tool} className={cn('flex items-center justify-between rounded-lg border p-3 md:border-green-200 md:bg-green-50 md:dark:border-green-800 md:dark:bg-green-900/20', mobileListRowClass)}>
              <span className="min-w-0 break-all font-mono text-sm md:text-green-800 md:dark:text-green-200 max-md:text-[13px] max-md:text-foreground">{tool}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onAllowedToolsChange(removeValue(allowedTools, tool))}
                className={cn('text-green-600 hover:text-green-700', mobileRemoveButtonClass)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {allowedTools.length === 0 && (
            <div className="py-6 text-center text-muted-foreground max-md:py-4 max-md:text-[13px]">
              {t('permissions.allowedTools.empty')}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500 max-md:hidden" />
          <h3 className={sectionHeadingClass}>{t('permissions.blockedTools.title')}</h3>
        </div>
        <p className={sectionDescriptionClass}>{t('permissions.blockedTools.description')}</p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={newDisallowedTool}
            onChange={(event) => setNewDisallowedTool(event.target.value)}
            placeholder={t('permissions.blockedTools.placeholder')}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddDisallowedTool(newDisallowedTool);
              }
            }}
            className={cn('h-10 flex-1', MOBILE_INPUT)}
          />
          <Button
            onClick={() => handleAddDisallowedTool(newDisallowedTool)}
            disabled={!newDisallowedTool.trim()}
            size="sm"
            className={cn('h-10 px-4', MOBILE_PRIMARY_BUTTON)}
          >
            <Plus className="mr-2 h-4 w-4 sm:mr-0" />
            <span className="sm:hidden">{t('permissions.actions.add')}</span>
          </Button>
        </div>

        <div className="space-y-2">
          {disallowedTools.map((tool) => (
            <div key={tool} className={cn('flex items-center justify-between rounded-lg border p-3 md:border-red-200 md:bg-red-50 md:dark:border-red-800 md:dark:bg-red-900/20', mobileListRowClass)}>
              <span className="min-w-0 break-all font-mono text-sm md:text-red-800 md:dark:text-red-200 max-md:text-[13px] max-md:text-foreground">{tool}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDisallowedToolsChange(removeValue(disallowedTools, tool))}
                className={cn('text-red-600 hover:text-red-700', mobileRemoveButtonClass)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {disallowedTools.length === 0 && (
            <div className="py-6 text-center text-muted-foreground max-md:py-4 max-md:text-[13px]">
              {t('permissions.blockedTools.empty')}
            </div>
          )}
        </div>
      </div>

      <div className={cn('rounded-lg p-4 md:border md:border-blue-200 md:bg-blue-50 md:dark:border-blue-800 md:dark:bg-blue-900/20', mobileExamplesClass)}>
        <h4 className="mb-2 font-medium md:text-blue-900 md:dark:text-blue-100 max-md:text-[15px] max-md:text-foreground">
          {t('permissions.toolExamples.title')}
        </h4>
        <ul className="space-y-1 break-words text-sm md:text-blue-800 md:dark:text-blue-200 max-md:space-y-2 max-md:text-[13px] max-md:text-muted-foreground">
          <li><code className={cn('rounded px-1 md:bg-blue-100 md:dark:bg-blue-800', mobileCodeClass)}>"Bash(git log:*)"</code> {t('permissions.toolExamples.bashGitLog')}</li>
          <li><code className={cn('rounded px-1 md:bg-blue-100 md:dark:bg-blue-800', mobileCodeClass)}>"Bash(git diff:*)"</code> {t('permissions.toolExamples.bashGitDiff')}</li>
          <li><code className={cn('rounded px-1 md:bg-blue-100 md:dark:bg-blue-800', mobileCodeClass)}>"Write"</code> {t('permissions.toolExamples.write')}</li>
          <li><code className={cn('rounded px-1 md:bg-blue-100 md:dark:bg-blue-800', mobileCodeClass)}>"Bash(rm:*)"</code> {t('permissions.toolExamples.bashRm')}</li>
        </ul>
      </div>

      {/* Below the examples, so they stay next to the two inputs whose syntax they explain. */}
      <ClaudeSettingsFileRules />

    </div>
  );
}

type CursorPermissionsProps = {
  agent: 'cursor';
  skipPermissions: boolean;
  onSkipPermissionsChange: (value: boolean) => void;
  allowedCommands: string[];
  onAllowedCommandsChange: (value: string[]) => void;
  disallowedCommands: string[];
  onDisallowedCommandsChange: (value: string[]) => void;
};

function CursorPermissions({
  skipPermissions,
  onSkipPermissionsChange,
  allowedCommands,
  onAllowedCommandsChange,
  disallowedCommands,
  onDisallowedCommandsChange,
}: Omit<CursorPermissionsProps, 'agent'>) {
  const { t } = useTranslation('settings');
  const [newAllowedCommand, setNewAllowedCommand] = useState('');
  const [newDisallowedCommand, setNewDisallowedCommand] = useState('');

  const handleAddAllowedCommand = (command: string) => {
    const updated = addUnique(allowedCommands, command);
    if (updated.length === allowedCommands.length) {
      return;
    }

    onAllowedCommandsChange(updated);
    setNewAllowedCommand('');
  };

  const handleAddDisallowedCommand = (command: string) => {
    const updated = addUnique(disallowedCommands, command);
    if (updated.length === disallowedCommands.length) {
      return;
    }

    onDisallowedCommandsChange(updated);
    setNewDisallowedCommand('');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-500 max-md:hidden" />
          <h3 className={sectionHeadingClass}>{t('permissions.title')}</h3>
        </div>
        <div className={cn('rounded-lg p-4 md:border md:border-orange-200 md:bg-orange-50 md:dark:border-orange-800 md:dark:bg-orange-900/20', MOBILE_CARD)}>
          <label className="flex items-center gap-3 max-md:gap-4">
            <input
              type="checkbox"
              checked={skipPermissions}
              onChange={(event) => onSkipPermissionsChange(event.target.checked)}
              className="h-4 w-4 flex-shrink-0 rounded border-input bg-card text-primary focus:ring-2 focus:ring-primary max-md:h-5 max-md:w-5 max-md:accent-foreground"
            />
            <div>
              <div className="font-medium md:text-orange-900 md:dark:text-orange-100 max-md:text-[15px] max-md:text-foreground">
                {t('permissions.skipPermissions.label')}
              </div>
              <div className="text-sm md:text-orange-700 md:dark:text-orange-300 max-md:text-[13px] max-md:text-muted-foreground">
                {t('permissions.skipPermissions.cursorDescription')}
              </div>
            </div>
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-green-500 max-md:hidden" />
          <h3 className={sectionHeadingClass}>{t('permissions.allowedCommands.title')}</h3>
        </div>
        <p className={sectionDescriptionClass}>{t('permissions.allowedCommands.description')}</p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={newAllowedCommand}
            onChange={(event) => setNewAllowedCommand(event.target.value)}
            placeholder={t('permissions.allowedCommands.placeholder')}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddAllowedCommand(newAllowedCommand);
              }
            }}
            className={cn('h-10 flex-1', MOBILE_INPUT)}
          />
          <Button
            onClick={() => handleAddAllowedCommand(newAllowedCommand)}
            disabled={!newAllowedCommand.trim()}
            size="sm"
            className={cn('h-10 px-4', MOBILE_PRIMARY_BUTTON)}
          >
            <Plus className="mr-2 h-4 w-4 sm:mr-0" />
            <span className="sm:hidden">{t('permissions.actions.add')}</span>
          </Button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground max-md:px-1 max-md:text-[13px]">
            {t('permissions.allowedCommands.quickAdd')}
          </p>
          <div className="flex flex-wrap gap-2">
            {COMMON_CURSOR_COMMANDS.map((command) => (
              <Button
                key={command}
                variant="outline"
                size="sm"
                onClick={() => handleAddAllowedCommand(command)}
                disabled={allowedCommands.includes(command)}
                className={cn('h-8 text-xs', mobileChipClass)}
              >
                {command}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {allowedCommands.map((command) => (
            <div key={command} className={cn('flex items-center justify-between rounded-lg border p-3 md:border-green-200 md:bg-green-50 md:dark:border-green-800 md:dark:bg-green-900/20', mobileListRowClass)}>
              <span className="min-w-0 break-all font-mono text-sm md:text-green-800 md:dark:text-green-200 max-md:text-[13px] max-md:text-foreground">{command}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onAllowedCommandsChange(removeValue(allowedCommands, command))}
                className={cn('text-green-600 hover:text-green-700', mobileRemoveButtonClass)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {allowedCommands.length === 0 && (
            <div className="py-6 text-center text-muted-foreground max-md:py-4 max-md:text-[13px]">
              {t('permissions.allowedCommands.empty')}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500 max-md:hidden" />
          <h3 className={sectionHeadingClass}>{t('permissions.blockedCommands.title')}</h3>
        </div>
        <p className={sectionDescriptionClass}>{t('permissions.blockedCommands.description')}</p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={newDisallowedCommand}
            onChange={(event) => setNewDisallowedCommand(event.target.value)}
            placeholder={t('permissions.blockedCommands.placeholder')}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddDisallowedCommand(newDisallowedCommand);
              }
            }}
            className={cn('h-10 flex-1', MOBILE_INPUT)}
          />
          <Button
            onClick={() => handleAddDisallowedCommand(newDisallowedCommand)}
            disabled={!newDisallowedCommand.trim()}
            size="sm"
            className={cn('h-10 px-4', MOBILE_PRIMARY_BUTTON)}
          >
            <Plus className="mr-2 h-4 w-4 sm:mr-0" />
            <span className="sm:hidden">{t('permissions.actions.add')}</span>
          </Button>
        </div>

        <div className="space-y-2">
          {disallowedCommands.map((command) => (
            <div key={command} className={cn('flex items-center justify-between rounded-lg border p-3 md:border-red-200 md:bg-red-50 md:dark:border-red-800 md:dark:bg-red-900/20', mobileListRowClass)}>
              <span className="min-w-0 break-all font-mono text-sm md:text-red-800 md:dark:text-red-200 max-md:text-[13px] max-md:text-foreground">{command}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDisallowedCommandsChange(removeValue(disallowedCommands, command))}
                className={cn('text-red-600 hover:text-red-700', mobileRemoveButtonClass)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {disallowedCommands.length === 0 && (
            <div className="py-6 text-center text-muted-foreground max-md:py-4 max-md:text-[13px]">
              {t('permissions.blockedCommands.empty')}
            </div>
          )}
        </div>
      </div>

      <div className={cn('rounded-lg p-4 md:border md:border-purple-200 md:bg-purple-50 md:dark:border-purple-800 md:dark:bg-purple-900/20', mobileExamplesClass)}>
        <h4 className="mb-2 font-medium md:text-purple-900 md:dark:text-purple-100 max-md:text-[15px] max-md:text-foreground">
          {t('permissions.shellExamples.title')}
        </h4>
        <ul className="space-y-1 break-words text-sm md:text-purple-800 md:dark:text-purple-200 max-md:space-y-2 max-md:text-[13px] max-md:text-muted-foreground">
          <li><code className={cn('rounded px-1 md:bg-purple-100 md:dark:bg-purple-800', mobileCodeClass)}>"Shell(ls)"</code> {t('permissions.shellExamples.ls')}</li>
          <li><code className={cn('rounded px-1 md:bg-purple-100 md:dark:bg-purple-800', mobileCodeClass)}>"Shell(git status)"</code> {t('permissions.shellExamples.gitStatus')}</li>
          <li><code className={cn('rounded px-1 md:bg-purple-100 md:dark:bg-purple-800', mobileCodeClass)}>"Shell(npm install)"</code> {t('permissions.shellExamples.npmInstall')}</li>
          <li><code className={cn('rounded px-1 md:bg-purple-100 md:dark:bg-purple-800', mobileCodeClass)}>"Shell(rm -rf)"</code> {t('permissions.shellExamples.rmRf')}</li>
        </ul>
      </div>
    </div>
  );
}

type CodexPermissionsProps = {
  agent: 'codex';
  permissionMode: CodexPermissionMode;
  onPermissionModeChange: (value: CodexPermissionMode) => void;
};

function CodexPermissions({ permissionMode, onPermissionModeChange }: Omit<CodexPermissionsProps, 'agent'>) {
  const { t } = useTranslation('settings');

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-green-500 max-md:hidden" />
          <h3 className={sectionHeadingClass}>{t('permissions.codex.permissionMode')}</h3>
        </div>
        <p className={sectionDescriptionClass}>{t('permissions.codex.description')}</p>

        <div
          className={cn(`cursor-pointer rounded-lg border p-4 transition-all ${permissionMode === 'default'
            ? 'border-border bg-accent'
            : 'border-border bg-card/50 active:border-border active:bg-accent/50'
            }`, mobileModeCardClass, permissionMode === 'default' ? 'max-md:border-foreground' : 'max-md:border-transparent')}
          onClick={() => onPermissionModeChange('default')}
        >
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name="codexPermissionMode"
              checked={permissionMode === 'default'}
              onChange={() => onPermissionModeChange('default')}
              className="mt-1 h-4 w-4 flex-shrink-0 text-green-600 max-md:mt-0.5 max-md:h-5 max-md:w-5 max-md:accent-foreground"
            />
            <div>
              <div className="font-medium text-foreground max-md:text-[15px]">{t('permissions.codex.modes.default.title')}</div>
              <div className="text-sm text-muted-foreground max-md:text-[13px]">
                {t('permissions.codex.modes.default.description')}
              </div>
            </div>
          </label>
        </div>

        <div
          className={cn(`cursor-pointer rounded-lg border p-4 transition-all ${permissionMode === 'acceptEdits'
            ? 'md:border-green-400 md:bg-green-50 md:dark:border-green-600 md:dark:bg-green-900/20'
            : 'border-border bg-card/50 active:border-border active:bg-accent/50'
            }`, mobileModeCardClass, permissionMode === 'acceptEdits' ? 'max-md:border-foreground' : 'max-md:border-transparent')}
          onClick={() => onPermissionModeChange('acceptEdits')}
        >
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name="codexPermissionMode"
              checked={permissionMode === 'acceptEdits'}
              onChange={() => onPermissionModeChange('acceptEdits')}
              className="mt-1 h-4 w-4 flex-shrink-0 text-green-600 max-md:mt-0.5 max-md:h-5 max-md:w-5 max-md:accent-foreground"
            />
            <div>
              <div className="font-medium md:text-green-900 md:dark:text-green-100 max-md:text-[15px] max-md:text-foreground">{t('permissions.codex.modes.acceptEdits.title')}</div>
              <div className="text-sm md:text-green-700 md:dark:text-green-300 max-md:text-[13px] max-md:text-muted-foreground">
                {t('permissions.codex.modes.acceptEdits.description')}
              </div>
            </div>
          </label>
        </div>

        <div
          className={cn(`cursor-pointer rounded-lg border p-4 transition-all ${permissionMode === 'bypassPermissions'
            ? 'md:border-orange-400 md:bg-orange-50 md:dark:border-orange-600 md:dark:bg-orange-900/20'
            : 'border-border bg-card/50 active:border-border active:bg-accent/50'
            }`, mobileModeCardClass, permissionMode === 'bypassPermissions' ? 'max-md:border-foreground' : 'max-md:border-transparent')}
          onClick={() => onPermissionModeChange('bypassPermissions')}
        >
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name="codexPermissionMode"
              checked={permissionMode === 'bypassPermissions'}
              onChange={() => onPermissionModeChange('bypassPermissions')}
              className="mt-1 h-4 w-4 flex-shrink-0 text-orange-600 max-md:mt-0.5 max-md:h-5 max-md:w-5 max-md:accent-foreground"
            />
            <div>
              <div className="flex items-center gap-2 font-medium md:text-orange-900 md:dark:text-orange-100 max-md:text-[15px] max-md:text-foreground">
                {t('permissions.codex.modes.bypassPermissions.title')}
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="text-sm md:text-orange-700 md:dark:text-orange-300 max-md:text-[13px] max-md:text-muted-foreground">
                {t('permissions.codex.modes.bypassPermissions.description')}
              </div>
            </div>
          </label>
        </div>

        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground max-md:flex max-md:min-h-[44px] max-md:items-center max-md:px-1 max-md:text-[15px]">
            {t('permissions.codex.technicalDetails')}
          </summary>
          <div className="mt-2 space-y-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground max-md:rounded-[20px] max-md:bg-card max-md:p-4 max-md:text-[13px]">
            <p><strong>{t('permissions.codex.modes.default.title')}:</strong> {t('permissions.codex.technicalInfo.default')}</p>
            <p><strong>{t('permissions.codex.modes.acceptEdits.title')}:</strong> {t('permissions.codex.technicalInfo.acceptEdits')}</p>
            <p><strong>{t('permissions.codex.modes.bypassPermissions.title')}:</strong> {t('permissions.codex.technicalInfo.bypassPermissions')}</p>
            <p className="text-xs opacity-75">{t('permissions.codex.technicalInfo.overrideNote')}</p>
          </div>
        </details>
      </div>
    </div>
  );
}

type PermissionsContentProps = ClaudePermissionsProps | CursorPermissionsProps | CodexPermissionsProps;

/** Rendered by AgentCategoryContentSection for the "permissions" category, one variant per agent provider. */
export default function PermissionsContent(props: PermissionsContentProps) {
  if (props.agent === 'claude') {
    return <ClaudePermissions {...props} />;
  }

  if (props.agent === 'cursor') {
    return <CursorPermissions {...props} />;
  }

  return <CodexPermissions {...props} />;
}

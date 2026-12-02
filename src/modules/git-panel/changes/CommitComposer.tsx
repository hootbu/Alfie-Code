import { Check, ChevronDown, GitCommit } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDeviceSettings } from '@/shared/hooks/useDeviceSettings';
import type { ConfirmationRequest } from '@/shared/types';

// Persists commit messages across unmount/remount, keyed by project path
const commitMessageCache = new Map<string, string>();

type CommitComposerProps = {
  isMobile: boolean;
  projectPath: string;
  selectedFileCount: number;
  isHidden: boolean;
  onCommit: (message: string) => Promise<boolean>;
  onRequestConfirmation: (request: ConfirmationRequest) => void;
};

/** Rendered by ChangesView to compose a commit message and commit the selected files. */
export default function CommitComposer({
  isMobile,
  projectPath,
  selectedFileCount,
  isHidden,
  onCommit,
  onRequestConfirmation,
}: CommitComposerProps) {
  const { t } = useTranslation();
  const [commitMessage, setCommitMessageRaw] = useState(() => commitMessageCache.get(projectPath) ?? '');

  const setCommitMessage = (msg: string) => {
    setCommitMessageRaw(msg);
    if (msg) {
      commitMessageCache.set(projectPath, msg);
    } else {
      commitMessageCache.delete(projectPath);
    }
  };

  const [isCommitting, setIsCommitting] = useState(false);
  const { isPhoneLandscape } = useDeviceSettings({ trackPWA: false });
  const [isCollapsedByUser, setIsCollapsed] = useState(isMobile);
  const isCollapsed = isCollapsedByUser && !isPhoneLandscape;

  const handleCommit = async (message = commitMessage) => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage || selectedFileCount === 0 || isCommitting) {
      return false;
    }

    setIsCommitting(true);
    try {
      const success = await onCommit(trimmedMessage);
      if (success) {
        setCommitMessage('');
      }
      return success;
    } finally {
      setIsCommitting(false);
    }
  };

  const requestCommitConfirmation = () => {
    const trimmedMessage = commitMessage.trim();
    if (!trimmedMessage || selectedFileCount === 0 || isCommitting) {
      return;
    }

    onRequestConfirmation({
      type: 'commit',
      message: t('git:composer.confirmCommit', { count: selectedFileCount, message: trimmedMessage }),
      onConfirm: async () => {
        await handleCommit(trimmedMessage);
      },
    });
  };

  return (
    <div
      className={`transition-all duration-300 ease-in-out land:max-h-none land:w-80 land:flex-none land:translate-y-0 land:overflow-y-auto land:opacity-100 ${
        isHidden ? 'max-h-0 -translate-y-2 overflow-hidden opacity-0' : 'max-h-96 translate-y-0 opacity-100'
      }`}
    >
      {isMobile && isCollapsed ? (
        <div className="border-b border-border/60 px-4 py-2 max-md:border-b-0 max-md:px-3">
          <button
            onClick={() => setIsCollapsed(false)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground transition-colors hover:bg-primary/90 max-md:h-11 max-md:rounded-full max-md:bg-foreground max-md:font-semibold max-md:text-background max-md:hover:bg-foreground max-md:active:opacity-80 max-md:text-[15px]"
          >
            <GitCommit className="h-4 w-4" />
            <span>{t('git:composer.commitFiles', { count: selectedFileCount })}</span>
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <div className="border-b border-border/60 px-4 py-3 max-md:mx-3 max-md:mb-2 max-md:rounded-[20px] max-md:border-b-0 max-md:bg-card max-md:p-3 land:mx-0 land:mb-0 land:flex land:h-full land:flex-col">
          {isMobile && !isPhoneLandscape && (
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground max-md:pl-1 max-md:text-[15px] max-md:font-semibold">{t('git:composer.title')}</span>
              <button
                onClick={() => setIsCollapsed(true)}
                className="rounded-lg p-1 transition-colors hover:bg-accent max-md:-my-2 max-md:-mr-1 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-transparent max-md:active:bg-foreground/10"
              >
                <ChevronDown className="h-4 w-4 rotate-180" />
              </button>
            </div>
          )}

          <textarea
            value={commitMessage}
            onChange={(event) => setCommitMessage(event.target.value)}
            placeholder={t('git:composer.placeholder')}
            className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/20 max-md:rounded-2xl max-md:border-foreground/[0.08] max-md:px-4 max-md:py-3 max-md:text-base max-md:focus:border-foreground/20 max-md:focus:ring-0 land:min-h-16 land:flex-1"
            rows={3}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                void handleCommit();
              }
            }}
          />

          <div className="mt-2 flex items-center justify-between max-md:mt-3 max-md:gap-3">
            <span className="text-sm text-muted-foreground max-md:pl-1 max-md:text-[13px]">
              {t('git:composer.filesSelected', { count: selectedFileCount })}
            </span>
            <button
              onClick={requestCommitConfirmation}
              disabled={!commitMessage.trim() || selectedFileCount === 0 || isCommitting}
              className="flex items-center space-x-1 rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 max-md:h-11 max-md:rounded-full max-md:bg-foreground max-md:font-semibold max-md:text-background max-md:hover:bg-foreground max-md:active:opacity-80 max-md:gap-2 max-md:space-x-0 max-md:px-5 max-md:text-[15px]"
            >
              <Check className="h-3 w-3 max-md:h-4 max-md:w-4" />
              <span>{isCommitting ? t('git:composer.committing') : t('git:composer.commit')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

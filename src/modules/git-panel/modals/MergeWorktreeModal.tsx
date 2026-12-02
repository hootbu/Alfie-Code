import { ArrowRight, GitMerge, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { MergeWorktreeOptions, WorktreeInfo } from '@/shared/types';

type MergeWorktreeModalProps = {
  /** Worktree being merged; null keeps the modal closed. */
  worktree: WorktreeInfo | null;
  /** Merge target — the branch checked out in the main worktree. */
  baseBranch: string | null;
  isMerging: boolean;
  onClose: () => void;
  onMerge: (worktreePath: string, options: MergeWorktreeOptions) => Promise<boolean>;
};

/** Rendered by WorktreesView to confirm merging a worktree branch into the base branch. */
export default function MergeWorktreeModal({
  worktree,
  baseBranch,
  isMerging,
  onClose,
  onMerge,
}: MergeWorktreeModalProps) {
  const { t, i18n } = useTranslation();
  const [squash, setSquash] = useState(true);
  const [message, setMessage] = useState('');
  const [removeAfterMerge, setRemoveAfterMerge] = useState(true);
  /** Tracks whether the user edited the message, so toggling squash only rewrites untouched defaults. */
  const [messageEdited, setMessageEdited] = useState(false);
  // Default commit message for the current branch/squash combination.
  const defaultMessage = useCallback((branch: string | null, nextSquash: boolean): string => {
    if (!branch) {
      return '';
    }
    return nextSquash
      ? t('git:merge.defaultSquash', { branch })
      : t('git:merge.defaultMerge', { branch });
  }, [t]);

  // Remembers which worktree the editable message belongs to, so the effect
  // below can tell a newly opened worktree apart from a locale change.
  const messageWorktreeRef = useRef<WorktreeInfo | null>(null);

  useEffect(() => {
    if (!worktree) {
      return;
    }
    if (messageWorktreeRef.current !== worktree) {
      // A new worktree resets every field, including the commit message.
      messageWorktreeRef.current = worktree;
      setSquash(true);
      setRemoveAfterMerge(true);
      setMessage(defaultMessage(worktree.branch, true));
      setMessageEdited(false);
      return;
    }
    // Same worktree after the locale changed: refresh the untouched default
    // message so the submitted merge uses the active language.
    if (!messageEdited) {
      setMessage(defaultMessage(worktree.branch, squash));
    }
  }, [worktree, i18n.language, squash, messageEdited, defaultMessage]);


  const handleSquashChange = (nextSquash: boolean) => {
    setSquash(nextSquash);
    if (!messageEdited) {
      setMessage(defaultMessage(worktree?.branch ?? null, nextSquash));
    }
  };

  const handleMerge = async () => {
    if (!worktree) {
      return;
    }

    const success = await onMerge(worktree.path, {
      squash,
      message: message.trim(),
      removeAfterMerge,
    });
    if (success) {
      onClose();
    }
  };

  if (!worktree) {
    return null;
  }

  const commitLabel = t('git:merge.commitsCount', { count: worktree.ahead });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 max-md:items-end max-md:p-0">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm max-md:backdrop-blur-none" onClick={onClose} />
      <div
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-border bg-card shadow-2xl max-md:max-h-[90dvh] max-md:max-w-none max-md:overflow-y-auto max-md:rounded-b-none max-md:rounded-t-[28px] max-md:border-0 max-md:bg-background max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-none land:max-h-full land:max-w-[30rem] land:overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="merge-worktree-title"
      >
        <div className="p-6 max-md:px-5 max-md:pb-4">
          <h3 id="merge-worktree-title" className="mb-1 text-lg font-semibold text-foreground">
            {t('git:merge.title')}
          </h3>

          {/* branch → base branch summary */}
          <div className="mb-4 flex items-center gap-2 text-sm">
            <span className="max-w-[45%] truncate rounded-md bg-primary/10 px-2 py-1 font-mono text-primary max-md:bg-muted max-md:text-foreground">
              {worktree.branch}
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="max-w-[45%] truncate rounded-md bg-muted px-2 py-1 font-mono text-foreground/80">
              {baseBranch}
            </span>
            <span className="ml-auto shrink-0 text-xs text-muted-foreground">{commitLabel}</span>
          </div>

          <label className="mb-3 flex cursor-pointer items-start gap-2 text-sm text-foreground/80">
            <input
              type="checkbox"
              checked={squash}
              onChange={(event) => handleSquashChange(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border accent-primary max-md:h-5 max-md:w-5 max-md:shrink-0 max-md:accent-foreground"
            />
            <span>
              {t('git:merge.squashLabel')}
              <span className="block text-xs text-muted-foreground">
                {t('git:merge.squashDesc', { count: worktree.ahead, branch: baseBranch })}
              </span>
            </span>
          </label>

          <div className="mb-3">
            <label htmlFor="merge-worktree-message" className="mb-2 block text-sm font-medium text-foreground/80">
              {t('git:merge.messageLabel')}
            </label>
            <textarea
              id="merge-worktree-message"
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                setMessageEdited(true);
              }}
              rows={2}
              className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/20 max-md:rounded-2xl max-md:border-foreground/[0.08] max-md:bg-card max-md:px-4 max-md:py-3 max-md:text-base max-md:focus:border-foreground/20 max-md:focus:ring-0"
            />
          </div>

          <label className="mb-4 flex cursor-pointer items-start gap-2 text-sm text-foreground/80">
            <input
              type="checkbox"
              checked={removeAfterMerge}
              onChange={(event) => setRemoveAfterMerge(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border accent-primary max-md:h-5 max-md:w-5 max-md:shrink-0 max-md:accent-foreground"
            />
            <span>
              {t('git:merge.cleanupLabel')}
              <span className="block text-xs text-muted-foreground">
                {t('git:merge.cleanupDesc')}
              </span>
            </span>
          </label>

          <div className="flex justify-end space-x-3 max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:space-x-0">
            <button
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:h-11 max-md:rounded-full max-md:bg-muted max-md:text-[15px] max-md:font-semibold max-md:text-foreground max-md:hover:bg-muted"
            >
              {t('git:confirm.cancel')}
            </button>
            <button
              onClick={() => void handleMerge()}
              disabled={isMerging || !message.trim()}
              className="flex items-center space-x-2 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 max-md:h-11 max-md:justify-center max-md:gap-2 max-md:space-x-0 max-md:rounded-full max-md:!bg-foreground max-md:text-[15px] max-md:font-semibold max-md:!text-background"
            >
              {isMerging ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>{t('git:merge.merging')}</span>
                </>
              ) : (
                <>
                  <GitMerge className="h-3 w-3" />
                  <span>{squash ? t('git:merge.squashAndMerge') : t('git:merge.merge')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

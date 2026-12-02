import { RefreshCw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { RemoveWorktreeOptions, WorktreeInfo } from '@/shared/types';

type RemoveWorktreeModalProps = {
  /** Worktree being removed; null keeps the modal closed. */
  worktree: WorktreeInfo | null;
  isRemoving: boolean;
  onClose: () => void;
  onRemove: (worktreePath: string, options: RemoveWorktreeOptions) => Promise<boolean>;
};

/** Rendered by WorktreesView to confirm removing a worktree and choose whether to delete its branch. */
export default function RemoveWorktreeModal({
  worktree,
  isRemoving,
  onClose,
  onRemove,
}: RemoveWorktreeModalProps) {
  const { t } = useTranslation();
  const [deleteBranch, setDeleteBranch] = useState(true);
  const [force, setForce] = useState(false);

  useEffect(() => {
    if (worktree) {
      setDeleteBranch(true);
      setForce(false);
    }
  }, [worktree]);

  const handleRemove = async () => {
    if (!worktree) {
      return;
    }

    const success = await onRemove(worktree.path, { force, deleteBranch });
    if (success) {
      onClose();
    }
  };

  if (!worktree) {
    return null;
  }

  const isDirty = worktree.changedFileCount > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 max-md:items-end max-md:p-0">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm max-md:backdrop-blur-none" onClick={onClose} />
      <div
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-border bg-card shadow-2xl max-md:max-h-[90dvh] max-md:max-w-none max-md:overflow-y-auto max-md:rounded-b-none max-md:rounded-t-[28px] max-md:border-0 max-md:bg-background max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-none land:max-h-full land:max-w-[30rem] land:overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="remove-worktree-title"
      >
        <div className="p-6 max-md:px-5 max-md:pb-4">
          <div className="mb-4 flex items-center">
            <div className="mr-3 rounded-full bg-red-100 p-2 dark:bg-red-900/30 max-md:hidden">
              <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
            </div>
            <h3 id="remove-worktree-title" className="text-lg font-semibold text-foreground">
              {t('git:remove.title')}
            </h3>
          </div>

          <p className="mb-3 text-sm text-muted-foreground">
            {t('git:remove.description', { branch: worktree.branch ?? t('git:remove.detachedHead') })}
          </p>

          {isDirty && (
            <p className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-400">
              {t('git:remove.uncommittedWarning', { count: worktree.changedFileCount })}
            </p>
          )}

          {worktree.branch && (
            <label className="mb-2 flex cursor-pointer items-center gap-2 text-sm text-foreground/80">
              <input
                type="checkbox"
                checked={deleteBranch}
                onChange={(event) => setDeleteBranch(event.target.checked)}
                className="h-4 w-4 rounded border-border accent-primary max-md:h-5 max-md:w-5 max-md:shrink-0 max-md:accent-foreground"
              />
              {t('git:remove.alsoDeleteBranch')} <span className="font-mono">{worktree.branch}</span>
            </label>
          )}

          {isDirty && (
            <label className="mb-2 flex cursor-pointer items-center gap-2 text-sm text-foreground/80">
              <input
                type="checkbox"
                checked={force}
                onChange={(event) => setForce(event.target.checked)}
                className="h-4 w-4 rounded border-border accent-primary max-md:h-5 max-md:w-5 max-md:shrink-0 max-md:accent-foreground"
              />
              {t('git:remove.discardChanges')}
            </label>
          )}

          <div className="mt-4 flex justify-end space-x-3 max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:space-x-0">
            <button
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:h-11 max-md:rounded-full max-md:bg-muted max-md:text-[15px] max-md:font-semibold max-md:text-foreground max-md:hover:bg-muted"
            >
              {t('git:confirm.cancel')}
            </button>
            <button
              onClick={() => void handleRemove()}
              disabled={isRemoving || (isDirty && !force)}
              className="flex items-center space-x-2 rounded-lg bg-red-600 px-4 py-2 text-sm text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 max-md:h-11 max-md:justify-center max-md:gap-2 max-md:space-x-0 max-md:rounded-full max-md:!bg-foreground max-md:text-[15px] max-md:font-semibold max-md:!text-background"
            >
              {isRemoving ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>{t('git:remove.removing')}</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-3 w-3" />
                  <span>{t('git:remove.remove')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

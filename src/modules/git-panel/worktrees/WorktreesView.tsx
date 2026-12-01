import {
  ArrowRightLeft,
  Check,
  GitFork,
  GitMerge,
  Home,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Project,WorktreeInfo } from '@/shared/types';
import { useWorktreesController } from '@/modules/git-panel/hooks/useWorktreesController';
import MergeWorktreeModal from '@/modules/git-panel/modals/MergeWorktreeModal';
import NewWorktreeModal from '@/modules/git-panel/modals/NewWorktreeModal';
import RemoveWorktreeModal from '@/modules/git-panel/modals/RemoveWorktreeModal';

type WorktreesViewProps = {
  isMobile: boolean;
  selectedProject: Project | null;
  localBranches: string[];
  onProjectSelect?: (project: Project) => void;
  onProjectsRefresh?: () => void;
};

/** Shortens an absolute worktree path to "container/folder" for display. */
function shortWorktreePath(worktreePath: string): string {
  const segments = worktreePath.split(/[\\/]/).filter(Boolean);
  return segments.slice(-2).join('/') || worktreePath;
}

// ---------------------------------------------------------------------------
// Worktree row
// ---------------------------------------------------------------------------

type WorktreeRowProps = {
  worktree: WorktreeInfo;
  isBusy: boolean;
  onOpen: () => void;
  onMerge: () => void;
  onRemove: () => void;
};

function WorktreeRow({ worktree, isBusy, onOpen, onMerge, onRemove }: WorktreeRowProps) {
  const { t } = useTranslation();
  const branchLabel = worktree.branch
    ?? (worktree.headSha ? t('git:worktrees.detachedAt', { sha: worktree.headSha.slice(0, 7) }) : t('git:worktrees.detached'));

  return (
    <div
      className={`group flex items-center gap-3 border-b border-border/40 px-4 py-3 transition-colors hover:bg-accent/40 max-md:min-h-14 max-md:border-foreground/[0.08] max-md:py-2 max-md:pr-2 max-md:last:border-0 max-md:hover:bg-transparent ${worktree.isCurrent ? 'bg-primary/5 max-md:bg-transparent' : ''}`}
    >
      {/* Worktree icon — house for the main checkout, fork for linked worktrees */}
      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border max-md:h-5 max-md:w-5 max-md:!border-0 max-md:!bg-transparent max-md:!text-muted-foreground ${
        worktree.isCurrent
          ? 'border-primary/30 bg-primary/10 text-primary'
          : 'border-border bg-muted/50 text-muted-foreground'
      }`}>
        {worktree.isMain ? <Home className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" /> : <GitFork className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" />}
      </div>

      {/* Name + status line */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2 max-md:gap-1.5">
          <span className={`truncate text-sm font-medium max-md:text-[15px] max-md:text-foreground ${worktree.isCurrent ? 'text-foreground' : 'text-foreground/80'}`}>
            {branchLabel}
          </span>
          {worktree.isCurrent && (
            <span className="shrink-0 rounded-full bg-primary/15 px-1.5 py-0.5 text-xs font-semibold text-primary max-md:bg-muted max-md:px-2 max-md:text-muted-foreground">
              {t('git:worktrees.current')}
            </span>
          )}
          {worktree.isMain && (
            <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
              {t('git:worktrees.mainWorktree')}
            </span>
          )}
          {worktree.isLocked && (
            <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
              {t('git:worktrees.locked')}
            </span>
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground max-md:text-[13px]">
          <span className="shrink-0 font-mono">{shortWorktreePath(worktree.path)}</span>
          {worktree.ahead > 0 && (
            <span className="shrink-0 text-green-600 dark:text-green-400 max-md:!text-muted-foreground">↑{worktree.ahead}</span>
          )}
          {worktree.behind > 0 && (
            <span className="shrink-0 text-primary max-md:text-muted-foreground">↓{worktree.behind}</span>
          )}
          {worktree.changedFileCount > 0 && (
            <span className="shrink-0 text-amber-600 dark:text-amber-400 max-md:!text-muted-foreground">
              {t('git:worktrees.changeCount', { count: worktree.changedFileCount })}
            </span>
          )}
          {worktree.lastCommitSubject && (
            <span className="truncate">{worktree.lastCommitSubject}</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className={`flex shrink-0 items-center gap-1 max-md:gap-0 ${
        worktree.isCurrent || isBusy
          ? 'opacity-100'
          : 'opacity-100 sm:opacity-0 sm:focus-within:opacity-100 sm:group-hover:opacity-100'
      } transition-opacity`}>
        {isBusy ? (
          <RefreshCw className="h-4 w-4 animate-spin text-muted-foreground max-md:mr-3" />
        ) : worktree.isCurrent ? (
          <Check className="h-4 w-4 text-primary max-md:mr-3 max-md:h-5 max-md:w-5 max-md:text-foreground" />
        ) : (
          <>
            <button
              onClick={onOpen}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:h-11 max-md:rounded-full max-md:px-3 max-md:text-[14px] max-md:text-foreground max-md:hover:bg-transparent max-md:active:bg-foreground/10"
              title={t('git:worktrees.switchTo', { name: branchLabel })}
            >
              <ArrowRightLeft className="h-3 w-3 max-md:hidden" />
              {t('git:worktrees.open')}
            </button>
            {!worktree.isMain && (
              <>
                <button
                  onClick={onMerge}
                  disabled={!worktree.branch || worktree.ahead === 0}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-transparent max-md:active:bg-foreground/10 max-md:hover:text-muted-foreground"
                  title={
                    worktree.ahead === 0
                      ? t('git:worktrees.nothingToMerge')
                      : t('git:worktrees.mergeInto', { branch: branchLabel })
                  }
                >
                  <GitMerge className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" />
                </button>
                <button
                  onClick={onRemove}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-transparent max-md:active:bg-foreground/10 max-md:hover:text-muted-foreground"
                  title={t('git:worktrees.removeTitle', { branch: branchLabel })}
                >
                  <Trash2 className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" />
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// WorktreesView
// ---------------------------------------------------------------------------

/** Rendered by GitPanel for the Worktrees tab, listing worktrees with their create/open/merge/remove actions. */
export default function WorktreesView({
  isMobile,
  selectedProject,
  localBranches,
  onProjectSelect,
  onProjectsRefresh,
}: WorktreesViewProps) {
  const { t } = useTranslation();
  const {
    worktreeData,
    isLoading,
    isCreatingWorktree,
    busyWorktreePath,
    actionError,
    clearActionError,
    refreshWorktrees,
    createWorktree,
    openWorktree,
    mergeWorktree,
    removeWorktree,
  } = useWorktreesController({ selectedProject, onProjectSelect, onProjectsRefresh });

  const [showNewWorktreeModal, setShowNewWorktreeModal] = useState(false);
  const [mergeTarget, setMergeTarget] = useState<WorktreeInfo | null>(null);
  const [removeTarget, setRemoveTarget] = useState<WorktreeInfo | null>(null);

  const worktrees = worktreeData?.worktrees ?? [];
  const linkedWorktreeCount = worktrees.filter((worktree) => !worktree.isMain).length;

  if (isLoading && worktrees.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center">
        <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Header row: count + create button */}
      <div className="flex items-center justify-between border-b border-border/40 px-4 py-2.5 max-md:gap-2 max-md:border-b-0 max-md:py-2 max-md:pl-5 max-md:pr-3">
        <span className="text-sm text-muted-foreground max-md:min-w-0 max-md:truncate max-md:text-[13px]">
          {linkedWorktreeCount === 0
            ? t('git:worktrees.noWorktrees')
            : t('git:worktrees.count', { count: linkedWorktreeCount })}
        </span>
        <div className="flex items-center gap-1.5 max-md:shrink-0 max-md:gap-1">
          <button
            onClick={() => void refreshWorktrees()}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-transparent max-md:active:bg-foreground/10 max-md:text-foreground"
            title={t('git:worktrees.refreshTitle')}
          >
            <RefreshCw className={`h-3.5 w-3.5 max-md:h-5 max-md:w-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setShowNewWorktreeModal(true)}
            disabled={!worktreeData}
            className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-50 max-md:h-11 max-md:rounded-full max-md:bg-muted max-md:px-4 max-md:text-[15px] max-md:font-semibold max-md:text-foreground max-md:hover:bg-muted max-md:active:bg-foreground/10"
          >
            <Plus className="h-3.5 w-3.5 max-md:h-4 max-md:w-4" />
            {t('git:worktrees.newWorktree')}
          </button>
        </div>
      </div>

      {/* Action error banner */}
      {actionError && (
        <div className="flex items-start gap-2 border-b border-destructive/30 bg-destructive/10 px-4 py-2.5 max-md:mx-3 max-md:mb-2 max-md:items-center max-md:rounded-2xl max-md:border-0 max-md:py-1 max-md:pr-1">
          <p className="min-w-0 flex-1 break-words text-xs text-destructive max-md:text-[13px]">{actionError}</p>
          <button
            onClick={clearActionError}
            className="shrink-0 text-destructive/70 transition-colors hover:text-destructive max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-transparent max-md:active:bg-foreground/10"
            title={t('git:worktrees.dismiss')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Worktree list */}
      <div className="flex-1 overflow-y-auto max-md:pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        <div className="max-md:mx-3 max-md:overflow-hidden max-md:rounded-[20px] max-md:bg-card">
            {worktrees.map((worktree) => (
            <WorktreeRow
              key={worktree.path}
              worktree={worktree}
              isBusy={busyWorktreePath === worktree.path}
              onOpen={() => void openWorktree(worktree.path)}
              onMerge={() => setMergeTarget(worktree)}
              onRemove={() => setRemoveTarget(worktree)}
            />
          ))}
        </div>

        {/* Explainer under the list while only the main worktree exists */}
        {linkedWorktreeCount === 0 && (
          <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
            <GitFork className="h-10 w-10 text-muted-foreground opacity-30" />
            <div>
              <p className="text-sm font-medium text-foreground/80 max-md:text-[15px] max-md:text-foreground">{t('git:worktrees.explainerTitle')}</p>
              <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground max-md:text-[13px]">
                {t('git:worktrees.explainerDescription')}
              </p>
            </div>
            <button
              onClick={() => setShowNewWorktreeModal(true)}
              disabled={!worktreeData}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 max-md:h-11 max-md:rounded-full max-md:bg-foreground max-md:px-6 max-md:text-[15px] max-md:font-semibold max-md:text-background max-md:hover:bg-foreground max-md:active:opacity-80"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('git:worktrees.createFirst')}
            </button>
          </div>
        )}
      </div>

      <NewWorktreeModal
        isOpen={showNewWorktreeModal}
        baseBranch={worktreeData?.baseBranch ?? null}
        localBranches={localBranches}
        repositoryRoot={worktreeData?.repositoryRoot ?? ''}
        isCreating={isCreatingWorktree}
        onClose={() => setShowNewWorktreeModal(false)}
        onCreate={createWorktree}
      />

      <MergeWorktreeModal
        worktree={mergeTarget}
        baseBranch={worktreeData?.baseBranch ?? null}
        isMerging={mergeTarget !== null && busyWorktreePath === mergeTarget.path}
        onClose={() => setMergeTarget(null)}
        onMerge={mergeWorktree}
      />

      <RemoveWorktreeModal
        worktree={removeTarget}
        isRemoving={removeTarget !== null && busyWorktreePath === removeTarget.path}
        onClose={() => setRemoveTarget(null)}
        onRemove={removeWorktree}
      />
    </div>
  );
}

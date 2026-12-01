import { Check, GitBranch, Globe, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ConfirmationRequest, GitRemoteStatus } from '@/shared/types';
import NewBranchModal from '@/modules/git-panel/modals/NewBranchModal';

type BranchesViewProps = {
  isMobile: boolean;
  isLoading: boolean;
  currentBranch: string;
  localBranches: string[];
  remoteBranches: string[];
  remoteStatus: GitRemoteStatus | null;
  isCreatingBranch: boolean;
  onSwitchBranch: (branchName: string) => Promise<boolean>;
  onCreateBranch: (branchName: string) => Promise<boolean>;
  onDeleteBranch: (branchName: string, force?: boolean) => Promise<boolean>;
  onRequestConfirmation: (request: ConfirmationRequest) => void;
};

// ---------------------------------------------------------------------------
// Branch row
// ---------------------------------------------------------------------------

type BranchRowProps = {
  name: string;
  isCurrent: boolean;
  isRemote: boolean;
  aheadCount: number;
  behindCount: number;
  onSwitch: () => void;
  onDelete: () => void;
};

function BranchRow({ name, isCurrent, isRemote, aheadCount, behindCount, onSwitch, onDelete }: BranchRowProps) {
  const { t } = useTranslation();
  return (
    <div
      className={`group flex items-center gap-3 border-b border-border/40 px-4 py-3 transition-colors hover:bg-accent/40 max-md:min-h-14 max-md:border-foreground/[0.08] max-md:py-1.5 max-md:pr-2 max-md:last:border-0 max-md:hover:bg-transparent ${isCurrent ? 'bg-primary/5 max-md:bg-transparent' : ''}`}
    >
      {/* Branch icon */}
      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border max-md:h-5 max-md:w-5 max-md:!border-0 max-md:!bg-transparent max-md:!text-muted-foreground ${
        isCurrent
          ? 'border-primary/30 bg-primary/10 text-primary'
          : isRemote
          ? 'border-border bg-muted text-muted-foreground'
          : 'border-border bg-muted/50 text-muted-foreground'
      }`}>
        {isRemote ? <Globe className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" /> : <GitBranch className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" />}
      </div>

      {/* Name + pills */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className={`truncate text-sm font-medium max-md:text-[15px] max-md:text-foreground ${isCurrent ? 'text-foreground' : 'text-foreground/80'}`}>
            {name}
          </span>
          {isCurrent && (
            <span className="shrink-0 rounded-full bg-primary/15 px-1.5 py-0.5 text-xs font-semibold text-primary max-md:bg-muted max-md:px-2 max-md:text-muted-foreground">
              {t('git:branches.current')}
            </span>
          )}
          {isRemote && !isCurrent && (
            <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
              {t('git:branches.remoteBadge')}
            </span>
          )}
        </div>
        {/* Ahead/behind — only meaningful for the current branch */}
        {isCurrent && (aheadCount > 0 || behindCount > 0) && (
          <div className="flex items-center gap-2 text-xs max-md:text-[13px]">
            {aheadCount > 0 && (
              <span className="text-green-600 dark:text-green-400 max-md:!text-muted-foreground">{t('git:branches.ahead', { n: aheadCount })}</span>
            )}
            {behindCount > 0 && (
              <span className="text-primary max-md:text-muted-foreground">{t('git:branches.behind', { n: behindCount })}</span>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className={`flex shrink-0 items-center gap-1 max-md:gap-0 max-md:opacity-100 ${isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
        {isCurrent ? (
          <Check className="h-4 w-4 text-primary max-md:mr-3 max-md:h-5 max-md:w-5 max-md:text-foreground" />
        ) : !isRemote ? (
          <>
            <button
              onClick={onSwitch}
              className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:h-11 max-md:rounded-full max-md:px-3 max-md:text-[14px] max-md:text-foreground max-md:hover:bg-transparent max-md:active:bg-foreground/10"
              title={t('git:branches.switchTo', { name })}
            >
              {t('git:branches.switch')}
            </button>
            <button
              onClick={onDelete}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-transparent max-md:hover:text-muted-foreground max-md:active:bg-foreground/10"
              title={t('git:branches.deleteTo', { name })}
            >
              <Trash2 className="h-3.5 w-3.5 max-md:h-[18px] max-md:w-[18px]" />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section header
// ---------------------------------------------------------------------------

function SectionHeader({ label, count }: { label: string; count: number }) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between bg-background/95 px-4 py-2 backdrop-blur-sm max-md:static max-md:bg-transparent max-md:px-5 max-md:pb-2 max-md:pt-4 max-md:backdrop-blur-none">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground max-md:text-[13px] max-md:font-medium max-md:normal-case max-md:tracking-normal">{label}</span>
      <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground max-md:bg-transparent max-md:text-[13px]">{count}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// BranchesView
// ---------------------------------------------------------------------------

/** Rendered by GitPanel for the Branches tab, listing local and remote branches with switch/create/delete actions. */
export default function BranchesView({
  isMobile,
  isLoading,
  currentBranch,
  localBranches,
  remoteBranches,
  remoteStatus,
  isCreatingBranch,
  onSwitchBranch,
  onCreateBranch,
  onDeleteBranch,
  onRequestConfirmation,
}: BranchesViewProps) {
  const { t } = useTranslation();
  const [showNewBranchModal, setShowNewBranchModal] = useState(false);
  const [branchSearchQuery, setBranchSearchQuery] = useState('');

  const aheadCount = remoteStatus?.ahead ?? 0;
  const behindCount = remoteStatus?.behind ?? 0;

  const normalizedQuery = branchSearchQuery.trim().toLowerCase();
  const filteredLocalBranches = useMemo(
    () => (normalizedQuery ? localBranches.filter((branch) => branch.toLowerCase().includes(normalizedQuery)) : localBranches),
    [localBranches, normalizedQuery],
  );
  const filteredRemoteBranches = useMemo(
    () => (normalizedQuery ? remoteBranches.filter((branch) => branch.toLowerCase().includes(normalizedQuery)) : remoteBranches),
    [normalizedQuery, remoteBranches],
  );

  const requestSwitch = (branch: string) => {
    onRequestConfirmation({
      type: 'commit', // reuse neutral type for switch
      message: t('git:branches.confirmSwitch', { branch }),
      onConfirm: () => void onSwitchBranch(branch),
    });
  };

  const requestDelete = (branch: string) => {
    onRequestConfirmation({
      type: 'deleteBranch',
      message: t('git:branches.confirmDelete', { branch }),
      onConfirm: () => void onDeleteBranch(branch),
      alternateConfirmation: {
        label: t('git:branches.forceDeleteLabel'),
        description: t('git:branches.forceDeleteDescription'),
        actionLabel: t('git:branches.forceDelete'),
        onConfirm: () => void onDeleteBranch(branch, true),
      },
    });
  };

  if (isLoading && localBranches.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center">
        <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Create branch button */}
      <div className="flex items-center justify-between border-b border-border/40 px-4 py-2.5 max-md:gap-3 max-md:border-b-0 max-md:py-2 max-md:pl-5 max-md:pr-3">
        <span className="text-sm text-muted-foreground max-md:min-w-0 max-md:truncate max-md:text-[13px]">
          {remoteBranches.length > 0
            ? t('git:branches.summaryLocalRemote', { local: localBranches.length, remote: remoteBranches.length })
            : t('git:branches.summaryLocal', { n: localBranches.length })}
        </span>
        <button
          onClick={() => setShowNewBranchModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/20 max-md:h-11 max-md:rounded-full max-md:bg-muted max-md:px-4 max-md:text-[15px] max-md:font-semibold max-md:text-foreground max-md:hover:bg-muted max-md:active:bg-foreground/10 max-md:shrink-0"
        >
          <Plus className="h-3.5 w-3.5 max-md:h-4 max-md:w-4" />
          {t('git:branches.newBranch')}
        </button>
      </div>

      {/* Branch search */}
      <div className="flex items-center gap-2 border-b border-border/40 px-4 py-2 max-md:mx-3 max-md:h-12 max-md:gap-3 max-md:rounded-2xl max-md:border max-md:border-foreground/[0.08] max-md:bg-card max-md:py-0 max-md:pr-1">
        <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground max-md:h-4 max-md:w-4" />
        <input
          type="text"
          value={branchSearchQuery}
          onChange={(event) => setBranchSearchQuery(event.target.value)}
          placeholder={t('git:branches.searchBranches')}
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none max-md:text-base"
        />
        {branchSearchQuery && (
          <button
            onClick={() => setBranchSearchQuery('')}
            className="shrink-0 text-muted-foreground transition-colors hover:text-foreground max-md:flex max-md:h-10 max-md:w-10 max-md:items-center max-md:justify-center max-md:rounded-full max-md:active:bg-foreground/10"
            title={t('git:branches.clearSearch')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Branch list */}
      <div className="flex-1 overflow-y-auto max-md:pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        {filteredLocalBranches.length > 0 && (
          <>
            <SectionHeader label={t('git:branches.localSection')} count={filteredLocalBranches.length} />
            <div className="max-md:mx-3 max-md:overflow-hidden max-md:rounded-[20px] max-md:bg-card">
              {filteredLocalBranches.map((branch) => (
                <BranchRow
                  key={`local:${branch}`}
                  name={branch}
                  isCurrent={branch === currentBranch}
                  isRemote={false}
                  aheadCount={branch === currentBranch ? aheadCount : 0}
                  behindCount={branch === currentBranch ? behindCount : 0}
                  onSwitch={() => requestSwitch(branch)}
                  onDelete={() => requestDelete(branch)}
                />
              ))}
            </div>
          </>
        )}

        {filteredRemoteBranches.length > 0 && (
          <>
            <SectionHeader label={t('git:branches.remoteSection')} count={filteredRemoteBranches.length} />
            <div className="max-md:mx-3 max-md:overflow-hidden max-md:rounded-[20px] max-md:bg-card">
              {filteredRemoteBranches.map((branch) => (
                <BranchRow
                  key={`remote:${branch}`}
                  name={branch}
                  isCurrent={false}
                  isRemote={true}
                  aheadCount={0}
                  behindCount={0}
                  onSwitch={() => requestSwitch(branch)}
                  onDelete={() => requestDelete(branch)}
                />
              ))}
            </div>
          </>
        )}

        {filteredLocalBranches.length === 0 && filteredRemoteBranches.length === 0 && (
          <div className="flex h-32 flex-col items-center justify-center gap-2 text-muted-foreground">
            <GitBranch className="h-10 w-10 opacity-30" />
            <p className="text-sm">{normalizedQuery ? t('git:branches.noMatch') : t('git:branches.noneFound')}</p>
          </div>
        )}
      </div>

      <NewBranchModal
        isOpen={showNewBranchModal}
        currentBranch={currentBranch}
        isCreatingBranch={isCreatingBranch}
        onClose={() => setShowNewBranchModal(false)}
        onCreateBranch={onCreateBranch}
      />
    </div>
  );
}

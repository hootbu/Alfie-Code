import { AlertCircle, Check, ChevronDown, Download, GitBranch, MoreHorizontal, Plus, RefreshCw, RotateCcw, Search, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { ConfirmationRequest, GitRemoteStatus } from '@/shared/types';
import { ActionMenu } from '@/shared/ui';
import NewBranchModal from '@/modules/git-panel/modals/NewBranchModal';

type GitPanelHeaderProps = {
  isMobile: boolean;
  viewTabs?: ReactNode;
  currentBranch: string;
  branches: string[];
  remoteStatus: GitRemoteStatus | null;
  isLoading: boolean;
  isCreatingBranch: boolean;
  isFetching: boolean;
  isPulling: boolean;
  isPushing: boolean;
  isPublishing: boolean;
  isRevertingLocalCommit: boolean;
  operationError: string | null;
  onRefresh: () => void;
  onRevertLocalCommit: () => Promise<void>;
  onSwitchBranch: (branchName: string) => Promise<boolean>;
  onCreateBranch: (branchName: string) => Promise<boolean>;
  onFetch: () => Promise<void>;
  onPull: () => Promise<void>;
  onPush: () => Promise<void>;
  onPublish: () => Promise<void>;
  onClearError: () => void;
  onRequestConfirmation: (request: ConfirmationRequest) => void;
};

/** Rendered by GitPanel to host the branch switcher and the fetch/pull/push/publish/revert actions. */
export default function GitPanelHeader({
  isMobile,
  viewTabs,
  currentBranch,
  branches,
  remoteStatus,
  isLoading,
  isCreatingBranch,
  isFetching,
  isPulling,
  isPushing,
  isPublishing,
  isRevertingLocalCommit,
  operationError,
  onRefresh,
  onRevertLocalCommit,
  onSwitchBranch,
  onCreateBranch,
  onFetch,
  onPull,
  onPush,
  onPublish,
  onClearError,
  onRequestConfirmation,
}: GitPanelHeaderProps) {
  const { t } = useTranslation();
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [showNewBranchModal, setShowNewBranchModal] = useState(false);
  const [branchSearchQuery, setBranchSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const branchSearchInputRef = useRef<HTMLInputElement | null>(null);

  // Focus the search box on open; drop any stale query on close.
  useEffect(() => {
    if (showBranchDropdown) {
      branchSearchInputRef.current?.focus();
    } else {
      setBranchSearchQuery('');
    }
  }, [showBranchDropdown]);

  const filteredBranches = useMemo(() => {
    const query = branchSearchQuery.trim().toLowerCase();
    if (!query) {
      return branches;
    }
    return branches.filter((branch) => branch.toLowerCase().includes(query));
  }, [branches, branchSearchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowBranchDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const aheadCount = remoteStatus?.ahead ?? 0;
  const behindCount = remoteStatus?.behind ?? 0;
  const remoteName = remoteStatus?.remoteName ?? 'remote';
  const anyPending = isFetching || isPulling || isPushing || isPublishing;

  const requestPullConfirmation = () => {
    onRequestConfirmation({
      type: 'pull',
      message: t('git:header.confirmPull', { count: behindCount, remote: remoteName }),
      onConfirm: onPull,
    });
  };

  const requestPushConfirmation = () => {
    onRequestConfirmation({
      type: 'push',
      message: t('git:header.confirmPush', { count: aheadCount, remote: remoteName }),
      onConfirm: onPush,
    });
  };

  const requestPublishConfirmation = () => {
    onRequestConfirmation({
      type: 'publish',
      message: t('git:header.confirmPublish', { branch: currentBranch, remote: remoteName }),
      onConfirm: onPublish,
    });
  };

  const requestRevertLocalCommitConfirmation = () => {
    onRequestConfirmation({
      type: 'revertLocalCommit',
      message: t('git:header.confirmRevert'),
      onConfirm: onRevertLocalCommit,
    });
  };

  const handleSwitchBranch = async (branchName: string) => {
    try {
      const success = await onSwitchBranch(branchName);
      if (success) setShowBranchDropdown(false);
    } catch (error) {
      console.error('[GitPanelHeader] Failed to switch branch:', error);
    }
  };

  return (
    <>
      {/* Branch row + action buttons */}
      <div className="flex items-center justify-between border-b border-border/60 max-md:gap-2 max-md:border-b-0 max-md:px-3 max-md:py-2 px-4 py-3">
        {/* Branch selector */}
        <div className="relative max-md:min-w-0" ref={dropdownRef}>
          <button
            onClick={() => setShowBranchDropdown((prev) => !prev)}
            className="flex items-center space-x-2 rounded-lg px-3 py-1.5 transition-colors hover:bg-accent max-md:h-11 max-md:max-w-full max-md:gap-2 max-md:space-x-0 max-md:rounded-full max-md:bg-card max-md:px-4 max-md:hover:bg-card max-md:active:bg-foreground/10 land:max-w-56"
          >
            <GitBranch className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="flex items-center gap-1 max-md:min-w-0">
              <span className="text-sm font-medium max-md:truncate max-md:text-[15px]">{currentBranch}</span>
              {remoteStatus?.hasRemote && (
                <span className="flex items-center gap-0.5 text-xs max-md:shrink-0 max-md:text-[13px] max-md:text-muted-foreground">
                  {aheadCount > 0 && (
                    <span className="text-green-600 dark:text-green-400 max-md:!text-muted-foreground" title={t('git:header.aheadTitle', { n: aheadCount })}>
                      ↑{aheadCount}
                    </span>
                  )}
                  {behindCount > 0 && (
                    <span className="text-primary max-md:text-muted-foreground" title={t('git:header.behindTitle', { n: behindCount })}>
                      ↓{behindCount}
                    </span>
                  )}
                  {remoteStatus.isUpToDate && (
                    <span className="text-muted-foreground" title={t('git:header.upToDate')}>✓</span>
                  )}
                </span>
              )}
            </span>
            <ChevronDown className={`h-3 w-3 shrink-0 text-muted-foreground transition-transform max-md:h-4 max-md:w-4 ${showBranchDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showBranchDropdown && (
            <div className="absolute left-0 top-full z-50 mt-1 w-64 overflow-hidden rounded-xl border border-border bg-card shadow-lg max-md:mt-2 max-md:w-[calc(100vw-1.5rem)] max-md:rounded-[20px] max-md:border-foreground/[0.08] land:w-80">
              <div className="flex items-center gap-2 border-b border-border px-3 py-2 max-md:h-12 max-md:gap-3 max-md:border-foreground/[0.08] max-md:px-4 max-md:py-0">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground max-md:h-4 max-md:w-4" />
                <input
                  ref={branchSearchInputRef}
                  type="text"
                  value={branchSearchQuery}
                  onChange={(event) => setBranchSearchQuery(event.target.value)}
                  placeholder={t('git:header.searchBranches')}
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none max-md:text-base"
                />
                {branchSearchQuery && (
                  <button
                    onClick={() => setBranchSearchQuery('')}
                    className="shrink-0 text-muted-foreground transition-colors hover:text-foreground max-md:-mr-2 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:active:bg-foreground/10"
                    title={t('git:header.clearSearch')}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto py-1 max-md:max-h-[50vh]">
                {filteredBranches.length === 0 ? (
                  <div className="px-4 py-3 text-center text-sm text-muted-foreground">{t('git:header.noMatchingBranches')}</div>
                ) : (
                  filteredBranches.map((branch) => (
                    <button
                      key={branch}
                      onClick={() => void handleSwitchBranch(branch)}
                      className={`w-full px-4 py-2 text-left text-sm transition-colors hover:bg-accent max-md:min-h-[52px] max-md:text-[15px] max-md:active:bg-foreground/10 ${
                        branch === currentBranch ? 'bg-accent/50 text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      <span className="flex items-center space-x-2">
                        {branch === currentBranch && <Check className="h-3 w-3 shrink-0 text-primary max-md:h-4 max-md:w-4 max-md:text-foreground" />}
                        <span className={`max-md:truncate ${branch === currentBranch ? 'font-medium' : ''}`}>{branch}</span>
                      </span>
                    </button>
                  ))
                )}
              </div>
              <div className="border-t border-border py-1 max-md:border-foreground/[0.08]">
                <button
                  onClick={() => {
                    setShowNewBranchModal(true);
                    setShowBranchDropdown(false);
                  }}
                  className="flex w-full items-center space-x-2 px-4 py-2 text-left text-sm transition-colors hover:bg-accent max-md:min-h-[52px] max-md:text-[15px] max-md:active:bg-foreground/10"
                >
                  <Plus className="h-3 w-3 max-md:h-4 max-md:w-4" />
                  <span>{t('git:header.createNewBranch')}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {viewTabs}

        {/* Action buttons */}
        <div className="flex shrink-0 items-center gap-2 max-md:gap-0">
          {remoteStatus?.hasRemote && (
            <>
              {!remoteStatus.hasUpstream ? (
                <button
                  onClick={requestPublishConfirmation}
                  disabled={anyPending}
                  className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-sm text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 max-md:h-11 max-md:w-11 max-md:justify-center max-md:rounded-full max-md:bg-transparent max-md:p-0 max-md:text-foreground max-md:hover:bg-transparent max-md:active:bg-foreground/10"
                  title={t('git:header.publishTitle', { branch: currentBranch, remote: remoteName })}
                >
                  <Upload className={`h-3 w-3 max-md:h-5 max-md:w-5 ${isPublishing ? 'animate-pulse' : ''}`} />
                  {!isMobile && <span>{isPublishing ? t('git:header.publishing') : t('git:header.publish')}</span>}
                </button>
              ) : (
                <>
                  {/* Fetch — always visible when remote exists */}
                  <button
                    onClick={() => void onFetch()}
                    disabled={anyPending}
                    className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-sm text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 max-md:h-11 max-md:w-11 max-md:justify-center max-md:rounded-full max-md:bg-transparent max-md:p-0 max-md:text-foreground max-md:hover:bg-transparent max-md:active:bg-foreground/10"
                    title={t('git:header.fetchTitle', { remote: remoteName })}
                  >
                    <RefreshCw className={`h-3 w-3 max-md:h-5 max-md:w-5 ${isFetching ? 'animate-spin' : ''}`} />
                    {!isMobile && <span>{isFetching ? t('git:header.fetching') : t('git:header.fetch')}</span>}
                  </button>

                  {behindCount > 0 && (
                    <button
                      onClick={requestPullConfirmation}
                      disabled={anyPending}
                      className="flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1 text-sm text-white transition-colors hover:bg-green-700 disabled:opacity-50 max-md:h-11 max-md:w-11 max-md:justify-center max-md:rounded-full max-md:bg-transparent max-md:p-0 max-md:text-foreground max-md:hover:bg-transparent max-md:active:bg-foreground/10"
                      title={t('git:header.pullTitle', { n: behindCount, remote: remoteName })}
                    >
                      <Download className={`h-3 w-3 max-md:h-5 max-md:w-5 ${isPulling ? 'animate-pulse' : ''}`} />
                      {!isMobile && <span>{isPulling ? t('git:header.pulling') : t('git:header.pullCount', { n: behindCount })}</span>}
                    </button>
                  )}

                  {aheadCount > 0 && (
                    <button
                      onClick={requestPushConfirmation}
                      disabled={anyPending}
                      className="flex items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1 text-sm text-white transition-colors hover:bg-orange-700 disabled:opacity-50 max-md:h-11 max-md:w-11 max-md:justify-center max-md:rounded-full max-md:bg-transparent max-md:p-0 max-md:text-foreground max-md:hover:bg-transparent max-md:active:bg-foreground/10"
                      title={t('git:header.pushTitle', { n: aheadCount, remote: remoteName })}
                    >
                      <Upload className={`h-3 w-3 max-md:h-5 max-md:w-5 ${isPushing ? 'animate-pulse' : ''}`} />
                      {!isMobile && <span>{isPushing ? t('git:header.pushing') : t('git:header.pushCount', { n: aheadCount })}</span>}
                    </button>
                  )}
                </>
              )}
            </>
          )}

          <button
            onClick={requestRevertLocalCommitConfirmation}
            disabled={isRevertingLocalCommit}
            className="rounded-lg p-1.5 transition-colors hover:bg-accent disabled:opacity-50 max-md:hidden"
            title={t('git:header.revertTitle')}
          >
            <RotateCcw
              className={`h-4 w-4 text-muted-foreground ${isRevertingLocalCommit ? 'animate-pulse' : ''}`}
            />
          </button>

          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="rounded-lg p-1.5 transition-colors hover:bg-accent max-md:hidden"
            title={t('git:header.refreshTitle')}
          >
            <RefreshCw className={`h-4 w-4 text-muted-foreground ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <ActionMenu
            label={t('chat:input.moreOptions')}
            icon={MoreHorizontal}
            iconOnly
            variant="ghost"
            className="md:hidden"
            triggerClassName="h-11 w-11 rounded-full p-0 text-foreground active:bg-foreground/10 [&_svg]:h-5 [&_svg]:w-5"
            menuClassName="rounded-[20px] border-foreground/[0.08] shadow-none [&_[role=menuitem]]:min-h-[52px] [&_[role=menuitem]]:items-center [&_[role=menuitem]]:text-[15px]"
            items={[
              {
                key: 'refresh',
                label: t('git:header.refreshTitle'),
                icon: RefreshCw,
                disabled: isLoading,
                onSelect: onRefresh,
              },
              {
                key: 'revert',
                label: t('git:header.revertTitle'),
                icon: RotateCcw,
                disabled: isRevertingLocalCommit,
                onSelect: requestRevertLocalCommitConfirmation,
              },
            ]}
          />
        </div>
      </div>

      {/* Inline error banner */}
      {operationError && (
        <div className="flex items-start gap-2 border-b border-destructive/20 bg-destructive/10 px-4 py-2.5 text-sm text-destructive max-md:mx-3 max-md:mb-2 max-md:items-center max-md:rounded-2xl max-md:border-0 max-md:py-1 max-md:pr-1 max-md:text-[13px]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1 leading-snug">{operationError}</span>
          <button
            onClick={onClearError}
            className="shrink-0 rounded p-0.5 hover:bg-destructive/20 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0"
            aria-label={t('git:header.dismissError')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <NewBranchModal
        isOpen={showNewBranchModal}
        currentBranch={currentBranch}
        isCreatingBranch={isCreatingBranch}
        onClose={() => setShowNewBranchModal(false)}
        onCreateBranch={onCreateBranch}
      />
    </>
  );
}

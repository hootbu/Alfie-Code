import { Plus, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

type NewBranchModalProps = {
  isOpen: boolean;
  currentBranch: string;
  isCreatingBranch: boolean;
  onClose: () => void;
  onCreateBranch: (branchName: string) => Promise<boolean>;
};

/** Rendered by GitPanelHeader and BranchesView to create a branch from the current one. */
export default function NewBranchModal({
  isOpen,
  currentBranch,
  isCreatingBranch,
  onClose,
  onCreateBranch,
}: NewBranchModalProps) {
  const { t } = useTranslation();
  const [newBranchName, setNewBranchName] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setNewBranchName('');
    }
  }, [isOpen]);

  const handleCreateBranch = async (): Promise<boolean> => {
    const branchName = newBranchName.trim();
    if (!branchName) {
      return false;
    }

    try {
      const success = await onCreateBranch(branchName);
      if (success) {
        setNewBranchName('');
        onClose();
      }
      return success;
    } catch (error) {
      console.error('Failed to create branch:', error);
      return false;
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 max-md:items-end max-md:p-0">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm max-md:backdrop-blur-none" onClick={onClose} />
      <div
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-border bg-card shadow-2xl max-md:max-h-[90dvh] max-md:max-w-none max-md:overflow-y-auto max-md:rounded-b-none max-md:rounded-t-[28px] max-md:border-0 max-md:bg-background max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-none land:max-h-full land:max-w-[30rem] land:overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-branch-title"
      >
        <div className="p-6 max-md:px-5 max-md:pb-4">
          <h3 className="mb-4 text-lg font-semibold text-foreground">{t('git:newBranch.title')}</h3>

          <div className="mb-4">
            <label htmlFor="git-new-branch-name" className="mb-2 block text-sm font-medium text-foreground/80">
              {t('git:newBranch.nameLabel')}
            </label>
            <input
              id="git-new-branch-name"
              type="text"
              value={newBranchName}
              onChange={(event) => setNewBranchName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !isCreatingBranch) {
                  event.preventDefault();
                  event.stopPropagation();
                  void handleCreateBranch();
                  return;
                }

                if (event.key === 'Escape' && !isCreatingBranch) {
                  event.preventDefault();
                  event.stopPropagation();
                  onClose();
                }
              }}
              placeholder="feature/new-feature"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/20 max-md:h-12 max-md:rounded-2xl max-md:border-foreground/[0.08] max-md:bg-card max-md:px-4 max-md:text-base max-md:focus:border-foreground/20 max-md:focus:ring-0"
              autoFocus
            />
          </div>

          <p className="mb-4 text-sm text-muted-foreground">
            {t('git:newBranch.createdFrom', { branch: currentBranch })}
          </p>

          <div className="flex justify-end space-x-3 max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:space-x-0">
            <button
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:h-11 max-md:rounded-full max-md:bg-muted max-md:text-[15px] max-md:font-semibold max-md:text-foreground max-md:hover:bg-muted"
            >
              {t('git:confirm.cancel')}
            </button>
            <button
              onClick={() => void handleCreateBranch()}
              disabled={!newBranchName.trim() || isCreatingBranch}
              className="flex items-center space-x-2 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 max-md:h-11 max-md:justify-center max-md:gap-2 max-md:space-x-0 max-md:rounded-full max-md:!bg-foreground max-md:text-[15px] max-md:font-semibold max-md:!text-background"
            >
              {isCreatingBranch ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>{t('git:newBranch.creating')}</span>
                </>
              ) : (
                <>
                  <Plus className="h-3 w-3" />
                  <span>{t('git:newBranch.create')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUp, ChevronRight, Eye, EyeOff, Folder, FolderOpen, FolderPlus, Home, Loader2, Plus, X } from 'lucide-react';

import { Button, Input } from '@/shared/ui';
import { browseFilesystemFolders, createFolderInFilesystem } from '@/modules/project-creation-wizard/utils/workspaceApi';
import { getParentPath, joinFolderPath } from '@/modules/project-creation-wizard/utils/pathUtils';
import type { FolderSuggestion } from '@/shared/types';

const QUICK_START_FOLDER_NAMES = ['Desktop', 'Documents', 'Developer', 'Projects'];

type FolderBrowserModalProps = {
  isOpen: boolean;
  autoAdvanceOnSelect: boolean;
  onClose: () => void;
  onFolderSelected: (folderPath: string, advanceToConfirm: boolean) => void;
};

/** Opened by WorkspacePathField so the user can browse the filesystem and pick or create the workspace folder. */
export default function FolderBrowserModal({
  isOpen,
  autoAdvanceOnSelect,
  onClose,
  onFolderSelected,
}: FolderBrowserModalProps) {
  const { t } = useTranslation();
  const [currentPath, setCurrentPath] = useState('~');
  const [folders, setFolders] = useState<FolderSuggestion[]>([]);
  const [loadingFolders, setLoadingFolders] = useState(false);
  const [showHiddenFolders, setShowHiddenFolders] = useState(false);
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rootPath, setRootPath] = useState<string | null>(null);
  const [rootFolders, setRootFolders] = useState<FolderSuggestion[]>([]);

  // Keep the loader stable across locale changes: t lands in a ref so an
  // open browser does not reload and snap back to the home folder when the
  // user switches language.
  const loadFoldersRef = useRef<(pathToLoad: string) => Promise<void>>();

  const loadFolders = useCallback(async (pathToLoad: string) => {
    setLoadingFolders(true);
    setError(null);

    try {
      const result = await browseFilesystemFolders(pathToLoad);
      setCurrentPath(result.path);
      setFolders(result.suggestions);
      if (pathToLoad === '~') {
        setRootPath(result.path);
        setRootFolders(result.suggestions);
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : t('folderBrowser.loadFailed'));
    } finally {
      setLoadingFolders(false);
    }
  }, [t]);

  useEffect(() => {
    loadFoldersRef.current = loadFolders;
  }, [loadFolders]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    void loadFoldersRef.current?.('~');
  }, [isOpen]);

  const visibleFolders = useMemo(
    () =>
      folders
        .filter((folder) => showHiddenFolders || !folder.name.startsWith('.'))
        .sort((firstFolder, secondFolder) =>
          firstFolder.name.toLowerCase().localeCompare(secondFolder.name.toLowerCase()),
        ),
    [folders, showHiddenFolders],
  );

  const resetNewFolderState = () => {
    setShowNewFolderInput(false);
    setNewFolderName('');
  };

  const handleClose = () => {
    setError(null);
    resetNewFolderState();
    onClose();
  };

  const handleCreateFolder = useCallback(async () => {
    if (!newFolderName.trim()) {
      return;
    }

    setCreatingFolder(true);
    setError(null);

    try {
      const folderPath = joinFolderPath(currentPath, newFolderName);
      const createdPath = await createFolderInFilesystem(folderPath);
      resetNewFolderState();
      await loadFolders(createdPath);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : t('folderBrowser.createFailed'));
    } finally {
      setCreatingFolder(false);
    }
  }, [currentPath, loadFolders, newFolderName, t]);

  const parentPath = currentPath === rootPath ? null : getParentPath(currentPath);
  const quickStartFolders = rootFolders.filter((folder) => QUICK_START_FOLDER_NAMES.includes(folder.name));
  const displayPath =
    rootPath && currentPath.startsWith(rootPath) ? `~${currentPath.slice(rootPath.length)}` : currentPath;
  const mobileIconButtonClass =
    'flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground active:bg-foreground/[0.06]';
  const quickStartChipClass = (isActive: boolean) =>
    `flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium ${
      isActive ? 'bg-foreground text-background' : 'bg-muted text-foreground'
    }`;

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm max-md:items-stretch max-md:bg-background max-md:p-0 max-md:backdrop-blur-none">
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800 max-md:h-full max-md:max-h-none max-md:max-w-none max-md:rounded-none max-md:border-0 max-md:bg-background max-md:font-sans max-md:shadow-none max-md:dark:bg-background">
        <div className="pt-[env(safe-area-inset-top)] md:hidden">
          <div className="flex items-center gap-1 px-2 pt-2">
            <button onClick={handleClose} className={mobileIconButtonClass} aria-label={t('common:cancel')}>
              <X className="h-6 w-6 text-foreground" />
            </button>
            <h3 className="flex-1 text-xl font-semibold text-foreground">{t('folderBrowser.title')}</h3>
            <button
              onClick={() => setShowHiddenFolders((previous) => !previous)}
              className={mobileIconButtonClass}
              aria-label={showHiddenFolders ? t('folderBrowser.hideHidden') : t('folderBrowser.showHidden')}
            >
              {showHiddenFolders ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setShowNewFolderInput((previous) => !previous)}
              className={mobileIconButtonClass}
              aria-label={t('folderBrowser.createNew')}
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
          <p className="truncate px-4 pb-3 text-[13px] text-muted-foreground" dir="rtl">
            <bdi>{displayPath}</bdi>
          </p>
          <div className="flex gap-2 overflow-x-auto px-4 pb-3">
            <button
              onClick={() => loadFolders('~')}
              className={quickStartChipClass(currentPath === rootPath)}
            >
              <Home className="h-4 w-4" />
              {t('folderBrowser.home')}
            </button>
            {quickStartFolders.map((folder) => (
              <button
                key={folder.path}
                onClick={() => loadFolders(folder.path)}
                className={quickStartChipClass(currentPath === folder.path)}
              >
                {folder.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700 max-md:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50">
              <FolderOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t('folderBrowser.title')}</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHiddenFolders((previous) => !previous)}
              className={`rounded-md p-2 transition-colors ${
                showHiddenFolders
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                  : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300'
              }`}
              title={showHiddenFolders ? t('folderBrowser.hideHidden') : t('folderBrowser.showHidden')}
            >
              {showHiddenFolders ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setShowNewFolderInput((previous) => !previous)}
              className={`rounded-md p-2 transition-colors ${
                showNewFolderInput
                  ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                  : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300'
              }`}
              title={t('folderBrowser.createNew')}
            >
              <Plus className="h-5 w-5" />
            </button>
            <button
              onClick={handleClose}
              className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {showNewFolderInput && (
          <div className="border-b border-gray-200 bg-blue-50 px-4 py-3 dark:border-gray-700 dark:bg-blue-900/20 max-md:border-0 max-md:bg-transparent max-md:pt-0 max-md:dark:bg-transparent">
            <div className="flex items-center gap-2">
              <Input
                type="text"
                value={newFolderName}
                onChange={(event) => setNewFolderName(event.target.value)}
                placeholder={t('folderBrowser.newFolderPlaceholder')}
                className="flex-1 max-md:h-[52px] max-md:rounded-2xl max-md:border-0 max-md:bg-card max-md:px-4 max-md:text-base max-md:shadow-none"
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    handleCreateFolder();
                  }
                  if (event.key === 'Escape') {
                    resetNewFolderState();
                  }
                }}
                autoFocus
              />
              <Button
                size="sm"
                onClick={handleCreateFolder}
                disabled={!newFolderName.trim() || creatingFolder}
                className="max-md:h-12 max-md:rounded-full max-md:bg-foreground max-md:px-5 max-md:font-semibold max-md:text-background max-md:shadow-none"
              >
                {creatingFolder ? <Loader2 className="h-4 w-4 animate-spin" /> : t('folderBrowser.create')}
              </Button>
              <Button size="sm" variant="ghost" onClick={resetNewFolderState} className="max-md:hidden">
                {t('common:cancel')}
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="px-4 pt-3">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 max-md:pt-0">
          {loadingFolders ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="space-y-1 max-md:space-y-0 max-md:divide-y max-md:divide-foreground/[0.08] max-md:overflow-hidden max-md:rounded-[20px] max-md:bg-card">
              {parentPath && (
                <button
                  onClick={() => loadFolders(parentPath)}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 max-md:min-h-[56px] max-md:rounded-none max-md:hover:bg-transparent max-md:active:bg-foreground/[0.06] max-md:dark:hover:bg-transparent"
                >
                  <FolderOpen className="h-5 w-5 text-gray-400 max-md:hidden" />
                  <ArrowUp className="h-5 w-5 text-muted-foreground md:hidden" />
                  <span className="font-medium text-gray-700 dark:text-gray-300 max-md:hidden">..</span>
                  <span className="text-[15px] font-medium text-foreground md:hidden">{t('folderBrowser.upOneLevel')}</span>
                </button>
              )}

              {visibleFolders.length === 0 ? (
                <div className="py-8 text-center text-gray-500 dark:text-gray-400 max-md:text-[13px] max-md:text-muted-foreground">
                  {t('folderBrowser.noSubfolders')}
                </div>
              ) : (
                visibleFolders.map((folder) => (
                  <div key={folder.path} className="flex items-center gap-2">
                    <button
                      onClick={() => loadFolders(folder.path)}
                      className="flex flex-1 items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 max-md:min-h-[56px] max-md:min-w-0 max-md:rounded-none max-md:hover:bg-transparent max-md:active:bg-foreground/[0.06] max-md:dark:hover:bg-transparent"
                    >
                      <FolderPlus className="h-5 w-5 text-blue-500 max-md:hidden" />
                      <Folder className="h-5 w-5 shrink-0 text-muted-foreground md:hidden" />
                      <span className="font-medium text-gray-900 dark:text-white max-md:min-w-0 max-md:flex-1 max-md:truncate max-md:text-[15px] max-md:text-foreground">
                        {folder.name}
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground md:hidden" />
                    </button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onFolderSelected(folder.path, autoAdvanceOnSelect)}
                      className="px-3 text-xs max-md:hidden"
                    >
                      {t('folderBrowser.select')}
                    </Button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 md:hidden land:pb-3 land:pt-2">
          <button
            onClick={() => onFolderSelected(currentPath, autoAdvanceOnSelect)}
            disabled={loadingFolders}
            className="flex h-12 w-full items-center justify-center rounded-full bg-foreground px-5 text-base font-semibold text-background disabled:opacity-50"
          >
            {t('folderBrowser.useThisFolder')}
          </button>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 max-md:hidden">
          <div className="flex items-center gap-2 bg-gray-50 px-4 py-3 dark:bg-gray-900/50">
            <span className="text-sm text-gray-600 dark:text-gray-400">{t('folderBrowser.pathLabel')}</span>
            <code className="flex-1 truncate font-mono text-sm text-gray-900 dark:text-white">
              {currentPath}
            </code>
          </div>
          <div className="flex items-center justify-end gap-2 p-4">
            <Button variant="outline" onClick={handleClose}>
              {t('common:cancel')}
            </Button>
            <Button
              variant="outline"
              onClick={() => onFolderSelected(currentPath, autoAdvanceOnSelect)}
            >
              {t('folderBrowser.useThisFolder')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

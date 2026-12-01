import { AlertCircle, ChevronRight, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { GitBranchDiffFile } from '@/shared/types';
import { getStatusBadgeClass, getStatusLabelKey } from '@/modules/git-panel/utils/gitPanelUtils';
import GitDiffViewer from '@/modules/git-panel/GitDiffViewer';

type CompareFileItemProps = {
  file: GitBranchDiffFile;
  isMobile: boolean;
  isExpanded: boolean;
  /** Unified diff once loaded; undefined while loading or after a failed load. */
  diff?: string;
  /** Why the diff could not be loaded, shown in place of it. */
  loadError?: string;
  wrapText: boolean;
  onToggleExpanded: (file: GitBranchDiffFile) => void;
  onOpenFile: (filePath: string) => void;
  onToggleWrapText: () => void;
};

/** Rendered by CompareView for one file that differs from the compare base, with its status badge and expandable diff. */
export default function CompareFileItem({
  file,
  isMobile,
  isExpanded,
  diff,
  loadError,
  wrapText,
  onToggleExpanded,
  onOpenFile,
  onToggleWrapText,
}: CompareFileItemProps) {
  const { t } = useTranslation();
  const statusLabel = t(getStatusLabelKey(file.status));
  const badgeClass = getStatusBadgeClass(file.status);
  const renamedFrom = file.oldPath ? t('git:compare.renamedFrom', { path: file.oldPath }) : null;
  // A rename with no hunks is a pure rename, which is worth saying explicitly
  // rather than showing the generic "no diff" placeholder.
  const isRenameOnly = file.status === 'R' && diff === '';

  return (
    <div className="border-b border-border last:border-0 max-md:border-foreground/[0.08]">
      <div className="flex items-center px-3 py-2 transition-colors hover:bg-accent/50 max-md:min-h-14 max-md:py-1.5 max-md:pl-4 max-md:pr-3 max-md:hover:bg-transparent">
        <div className="flex min-w-0 flex-1 items-center">
          <button
            onClick={(event) => {
              event.stopPropagation();
              onToggleExpanded(file);
            }}
            className="mr-2 cursor-pointer rounded p-0.5 hover:bg-accent max-md:-ml-2 max-md:mr-0 max-md:flex max-md:h-11 max-md:w-11 max-md:shrink-0 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-transparent max-md:active:bg-foreground/10"
            title={isExpanded ? t('git:item.collapseDiff') : t('git:item.expandDiff')}
            aria-expanded={isExpanded}
          >
            <ChevronRight className={`h-3 w-3 transition-transform max-md:h-4 max-md:w-4 max-md:text-muted-foreground duration-200 ease-in-out ${isExpanded ? 'rotate-90' : 'rotate-0'}`} />
          </button>

          <span
            className="flex min-w-0 flex-1 cursor-pointer flex-col text-sm hover:text-primary hover:underline max-md:text-[15px] max-md:hover:text-foreground max-md:hover:no-underline"
            onClick={(event) => {
              event.stopPropagation();
              onOpenFile(file.path);
            }}
            title={t('git:item.openFileTitle')}
          >
            <span className="truncate">{file.path}</span>
            {renamedFrom && (
              <span className="truncate text-[11px] italic text-muted-foreground max-md:text-[13px] max-md:not-italic">{renamedFrom}</span>
            )}
          </span>

          <span
            className={`ml-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${badgeClass} max-md:h-6 max-md:w-6 max-md:rounded-full max-md:!border-0 max-md:!bg-muted max-md:text-[11px] max-md:!text-muted-foreground`}
            title={statusLabel}
          >
            {file.status}
          </span>
        </div>
      </div>

      {/* No translate here: a transform transition on the last row leaves its
          nested diff scroller unpainted in Chromium once the animation ends. */}
      <div
        className={`overflow-hidden bg-muted/50 transition-all max-md:bg-background duration-300 ease-in-out ${
          isExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="flex items-center justify-between border-b border-border p-2 max-md:border-foreground/[0.08] max-md:px-4">
          <span className="flex items-center gap-2">
            <span className={`inline-flex h-5 w-5 items-center justify-center rounded border text-[10px] font-bold ${badgeClass} max-md:h-6 max-md:w-6 max-md:rounded-full max-md:!border-0 max-md:!bg-muted max-md:text-[11px] max-md:!text-muted-foreground`}>
              {file.status}
            </span>
            <span className="text-sm font-medium text-foreground max-md:text-[13px] max-md:text-muted-foreground">{statusLabel}</span>
          </span>
          {isMobile && (
            <button
              onClick={(event) => {
                event.stopPropagation();
                onToggleWrapText();
              }}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground max-md:-my-1.5 max-md:h-11 max-md:rounded-full max-md:px-3 max-md:active:bg-foreground/10"
              title={wrapText ? t('git:item.switchToScroll') : t('git:item.switchToWrap')}
            >
              {wrapText ? t('git:item.scroll') : t('git:item.wrap')}
            </button>
          )}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {loadError !== undefined ? (
            <div className="flex items-start gap-2 p-3 text-xs text-muted-foreground">
              <AlertCircle className="h-4 w-4 shrink-0 text-destructive/70" />
              <span className="min-w-0 break-words">
                <span className="font-medium text-foreground">{t('git:compare.fileLoadError')}</span>
                {' '}
                {loadError}
              </span>
            </div>
          ) : diff === undefined ? (
            // Only animate while visible; a hidden spinner would keep the compositor busy.
            isExpanded && (
              <div className="flex h-16 items-center justify-center">
                <RefreshCw className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )
          ) : isRenameOnly ? (
            <div className="p-4 text-center text-sm text-muted-foreground">{t('git:compare.renameOnly')}</div>
          ) : (
            <GitDiffViewer diff={diff} isMobile={isMobile} wrapText={wrapText} />
          )}
        </div>
      </div>
    </div>
  );
}

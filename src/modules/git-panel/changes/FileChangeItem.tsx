import { ChevronRight, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { FileStatusCode } from '@/shared/types';
import { getStatusBadgeClass, getStatusLabelKey } from '@/modules/git-panel/utils/gitPanelUtils';
import GitDiffViewer from '@/modules/git-panel/GitDiffViewer';

type FileChangeItemProps = {
  filePath: string;
  status: FileStatusCode;
  isMobile: boolean;
  isExpanded: boolean;
  isSelected: boolean;
  diff?: string;
  wrapText: boolean;
  onToggleSelected: (filePath: string) => void;
  onToggleExpanded: (filePath: string) => void;
  onOpenFile: (filePath: string) => void;
  onToggleWrapText: () => void;
  onRequestFileAction: (filePath: string, status: FileStatusCode) => void;
};

/** Rendered by FileChangeList for one changed file, with its status badge, row actions and expandable diff. */
export default function FileChangeItem({
  filePath,
  status,
  isMobile,
  isExpanded,
  isSelected,
  diff,
  wrapText,
  onToggleSelected,
  onToggleExpanded,
  onOpenFile,
  onToggleWrapText,
  onRequestFileAction,
}: FileChangeItemProps) {
  const { t } = useTranslation();
  const statusLabel = t(getStatusLabelKey(status));
  const badgeClass = getStatusBadgeClass(status);

  return (
    <div className="border-b border-border last:border-0 max-md:border-foreground/[0.08]">
      <div className="flex items-center px-3 py-2 transition-colors hover:bg-accent/50 max-md:min-h-14 max-md:py-1.5 max-md:pl-4 max-md:pr-3 max-md:hover:bg-transparent">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelected(filePath)}
          onClick={(event) => event.stopPropagation()}
          className="mr-2 rounded border-border bg-background text-primary checked:bg-primary focus:ring-primary/40 max-md:h-5 max-md:w-5 max-md:shrink-0 max-md:rounded-md max-md:border-foreground/25 max-md:text-foreground max-md:checked:bg-foreground max-md:focus:ring-0"
        />

        <div className="flex min-w-0 flex-1 items-center">
          <button
            onClick={(event) => {
              event.stopPropagation();
              onToggleExpanded(filePath);
            }}
            className="mr-2 cursor-pointer rounded p-0.5 hover:bg-accent max-md:-ml-2 max-md:mr-0 max-md:flex max-md:h-11 max-md:w-11 max-md:shrink-0 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:hover:bg-transparent max-md:active:bg-foreground/10"
            title={isExpanded ? t('git:item.collapseDiff') : t('git:item.expandDiff')}
          >
            <ChevronRight className={`h-3 w-3 transition-transform max-md:h-4 max-md:w-4 max-md:text-muted-foreground duration-200 ease-in-out ${isExpanded ? 'rotate-90' : 'rotate-0'}`} />
          </button>

          <span
            className="flex-1 cursor-pointer truncate text-sm hover:text-primary hover:underline max-md:min-w-0 max-md:text-[15px] max-md:hover:text-foreground max-md:hover:no-underline"
            onClick={(event) => {
              event.stopPropagation();
              onOpenFile(filePath);
            }}
            title={t('git:item.openFileTitle')}
          >
            {filePath}
          </span>

          <span className="flex items-center gap-1 max-md:shrink-0 max-md:gap-0.5">
            {(status === 'M' || status === 'D' || status === 'U') && (
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  onRequestFileAction(filePath, status);
                }}
                className="flex items-center gap-1 rounded p-1 font-medium text-destructive hover:bg-destructive/10 max-md:h-11 max-md:w-11 max-md:justify-center max-md:rounded-full max-md:p-0 max-md:text-muted-foreground max-md:hover:bg-transparent max-md:active:bg-foreground/10"
                title={status === 'U' ? t('git:item.deleteUntrackedTitle') : t('git:item.discardChangesTitle')}
              >
                <Trash2 className="h-3 w-3 max-md:h-[18px] max-md:w-[18px]" />
              </button>
            )}

            <span
              className={`inline-flex h-5 w-5 items-center justify-center rounded border text-[10px] font-bold ${badgeClass} max-md:h-6 max-md:w-6 max-md:rounded-full max-md:!border-0 max-md:!bg-muted max-md:text-[11px] max-md:!text-muted-foreground`}
              title={statusLabel}
            >
              {status}
            </span>
          </span>
        </div>
      </div>

      <div
        className={`duration-400 overflow-hidden bg-muted/50 max-md:bg-background transition-all ease-in-out ${isExpanded && diff ? 'max-h-[600px] translate-y-0 opacity-100' : 'max-h-0 -translate-y-1 opacity-0'
          }`}
      >
        <div className="flex items-center justify-between border-b border-border p-2 max-md:border-foreground/[0.08] max-md:px-4">
          <span className="flex items-center gap-2">
            <span className={`inline-flex h-5 w-5 items-center justify-center rounded border text-[10px] font-bold ${badgeClass} max-md:h-6 max-md:w-6 max-md:rounded-full max-md:!border-0 max-md:!bg-muted max-md:text-[11px] max-md:!text-muted-foreground`}>
              {status}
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
          {diff && <GitDiffViewer diff={diff} isMobile={isMobile} wrapText={wrapText} />}
        </div>
      </div>
    </div>
  );
}

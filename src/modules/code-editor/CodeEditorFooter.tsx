type CodeEditorFooterProps = {
  content: string;
  linesLabel: string;
  charactersLabel: string;
  shortcutsLabel: string;
};

/** Rendered by CodeEditor inside the code-editor module to show the open file's line and character counts plus the shortcut hint. */
export default function CodeEditorFooter({
  content,
  linesLabel,
  charactersLabel,
  shortcutsLabel,
}: CodeEditorFooterProps) {
  return (
    <div className="flex flex-shrink-0 items-center justify-between border-t border-border bg-muted px-3 py-1.5 max-md:border-foreground/[0.08] max-md:bg-background max-md:px-4 max-md:pb-[calc(env(safe-area-inset-bottom)+0.5rem)] max-md:pt-2 land:hidden">
      <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400 max-md:text-[13px] max-md:text-muted-foreground max-md:dark:text-muted-foreground">
        <span>
          {linesLabel} {content.split('\n').length}
        </span>
        <span>
          {charactersLabel} {content.length}
        </span>
      </div>

      <div className="text-xs text-gray-500 dark:text-gray-400 max-md:hidden">{shortcutsLabel}</div>
    </div>
  );
}

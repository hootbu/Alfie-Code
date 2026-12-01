import { useMemo } from 'react';

type PrdEditorFooterProps = {
  content: string;
};

type ContentStats = {
  lines: number;
  characters: number;
  words: number;
};

function getContentStats(content: string): ContentStats {
  return {
    lines: content.split('\n').length,
    characters: content.length,
    words: content.split(/\s+/).filter(Boolean).length,
  };
}

/** Rendered by PrdEditorWorkspace inside the prd-editor module to show PRD line, character and word counts plus the shortcut hint. */
export default function PrdEditorFooter({ content }: PrdEditorFooterProps) {
  const stats = useMemo(() => getContentStats(content), [content]);

  return (
    <div className="flex flex-shrink-0 items-center justify-between border-t border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800 max-md:order-3 max-md:border-foreground/[0.08] max-md:bg-background max-md:px-4 max-md:pb-[calc(env(safe-area-inset-bottom)+0.5rem)] max-md:pt-2 dark:max-md:border-foreground/[0.08] dark:max-md:bg-background">
      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 max-md:min-w-0 max-md:gap-3 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">
        <span>Lines: {stats.lines}</span>
        <span>Characters: {stats.characters}</span>
        <span>Words: {stats.words}</span>
        <span className="max-md:hidden">Format: Markdown</span>
      </div>

      <div className="text-sm text-gray-500 dark:text-gray-400 max-md:hidden">Press Ctrl+S to save and Esc to close</div>
    </div>
  );
}

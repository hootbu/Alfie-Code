import React from 'react';

type FileListItem = {
  path: string;
  onClick?: () => void;
};

type FileListContentProps = {
  files: string[] | FileListItem[];
  onFileClick?: (filePath: string) => void;
  title?: string;
};

/**
 * Renders a compact comma-separated list of clickable file names
 * Used by: Grep/Glob results
 *
 * Rendered by chat's ToolRenderer as the content of a file-list tool result.
 */
export const FileListContent: React.FC<FileListContentProps> = ({
  files,
  onFileClick,
  title
}) => {
  return (
    <div>
      {title && (
        <div className="mb-1 text-[11px] text-gray-500 dark:text-gray-400 max-md:mb-2 max-md:text-[13px] max-md:!text-muted-foreground">
          {title}
        </div>
      )}
      <div className="flex max-h-48 flex-wrap gap-x-1 gap-y-0.5 overflow-y-auto max-md:max-h-64 max-md:gap-x-1.5 max-md:gap-y-1.5">
        {files.map((file, index) => {
          const filePath = typeof file === 'string' ? file : file.path;
          const fileName = filePath.split('/').pop() || filePath;
          const handleClick = typeof file === 'string'
            ? () => onFileClick?.(file)
            : file.onClick;

          return (
            <span key={index} className="inline-flex items-center">
              <button
                onClick={handleClick}
                className="font-mono text-[11px] text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300 max-md:min-h-[36px] max-md:rounded-full max-md:bg-foreground/[0.05] max-md:px-3 max-md:text-[13px] max-md:!text-foreground max-md:hover:no-underline"
                title={filePath}
              >
                {fileName}
              </button>
              {index < files.length - 1 && (
                <span className="ml-1 text-[10px] text-gray-300 dark:text-gray-600 max-md:hidden">,</span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};

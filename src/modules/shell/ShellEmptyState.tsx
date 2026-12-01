type ShellEmptyStateProps = {
  title: string;
  description: string;
};

/** Rendered by Shell in place of the terminal when no project is selected. */
export default function ShellEmptyState({ title, description }: ShellEmptyStateProps) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="text-center text-gray-500 dark:text-gray-400 max-md:px-8 max-md:text-muted-foreground max-md:dark:text-muted-foreground">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 max-md:bg-card max-md:dark:bg-card">
          <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-semibold max-md:text-[17px] max-md:text-foreground">{title}</h3>
        <p className="max-md:text-[15px]">{description}</p>
      </div>
    </div>
  );
}

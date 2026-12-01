import type { LucideIcon } from 'lucide-react';

type FileTreeEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

/** Rendered by FileTreeBody for the load-failure, empty-project and no-search-match states. */
export default function FileTreeEmptyState({ icon: Icon, title, description }: FileTreeEmptyStateProps) {
  return (
    <div className="py-8 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-muted max-md:bg-transparent">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <h4 className="mb-1 font-medium text-foreground max-md:text-[15px]">{title}</h4>
      <p className="text-sm text-muted-foreground max-md:px-6 max-md:text-[13px]">{description}</p>
    </div>
  );
}


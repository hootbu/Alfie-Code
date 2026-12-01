import { useTranslation } from 'react-i18next';

import type { TaskBoardSortField, TaskBoardSortOrder } from '@/shared/types';

type TaskFiltersPanelProps = {
  showFilters: boolean;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  priorityFilter: string;
  onPriorityFilterChange: (priority: string) => void;
  sortField: TaskBoardSortField;
  sortOrder: TaskBoardSortOrder;
  onSortConfigChange: (field: TaskBoardSortField, order: TaskBoardSortOrder) => void;
  statuses: string[];
  priorities: string[];
  filteredTaskCount: number;
  totalTaskCount: number;
  onClearFilters: () => void;
};

/** Rendered by TaskBoardToolbar as the expandable status/priority filter and sort panel. */
export default function TaskFiltersPanel({
  showFilters,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  sortField,
  sortOrder,
  onSortConfigChange,
  statuses,
  priorities,
  filteredTaskCount,
  totalTaskCount,
  onClearFilters,
}: TaskFiltersPanelProps) {
  const { t } = useTranslation('tasks');

  if (!showFilters) {
    return null;
  }

  return (
    <div className="space-y-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-800 max-md:rounded-[20px] max-md:border max-md:border-foreground/[0.08] max-md:bg-card dark:max-md:bg-card">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300 max-md:mb-1.5 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('filters.status')}</label>
          <select
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-800 max-md:h-12 max-md:rounded-2xl max-md:border-foreground/[0.08] max-md:bg-background max-md:px-4 max-md:text-base dark:max-md:border-foreground/[0.08] dark:max-md:bg-background"
          >
            <option value="all">{t('filters.allStatuses')}</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t(`statuses.${status}`, status)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300 max-md:mb-1.5 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('filters.priority')}</label>
          <select
            value={priorityFilter}
            onChange={(event) => onPriorityFilterChange(event.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-800 max-md:h-12 max-md:rounded-2xl max-md:border-foreground/[0.08] max-md:bg-background max-md:px-4 max-md:text-base dark:max-md:border-foreground/[0.08] dark:max-md:bg-background"
          >
            <option value="all">{t('filters.allPriorities')}</option>
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {t(`priorities.${priority}`, priority)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300 max-md:mb-1.5 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('filters.sortBy')}</label>
          <select
            value={`${sortField}-${sortOrder}`}
            onChange={(event) => {
              const [field, order] = event.target.value.split('-') as [TaskBoardSortField, TaskBoardSortOrder];
              onSortConfigChange(field, order);
            }}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-800 max-md:h-12 max-md:rounded-2xl max-md:border-foreground/[0.08] max-md:bg-background max-md:px-4 max-md:text-base dark:max-md:border-foreground/[0.08] dark:max-md:bg-background"
          >
            <option value="id-asc">{t('sort.idAsc')}</option>
            <option value="id-desc">{t('sort.idDesc')}</option>
            <option value="title-asc">{t('sort.titleAsc')}</option>
            <option value="title-desc">{t('sort.titleDesc')}</option>
            <option value="status-asc">{t('sort.statusAsc')}</option>
            <option value="status-desc">{t('sort.statusDesc')}</option>
            <option value="priority-asc">{t('sort.priorityAsc')}</option>
            <option value="priority-desc">{t('sort.priorityDesc')}</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">
          {t('filters.showing', { filtered: filteredTaskCount, total: totalTaskCount })}
        </div>
        <button onClick={onClearFilters} className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 max-md:h-11 max-md:rounded-full max-md:bg-muted max-md:px-4 max-md:font-semibold max-md:text-foreground dark:max-md:text-foreground">
          {t('filters.clearFilters')}
        </button>
      </div>
    </div>
  );
}

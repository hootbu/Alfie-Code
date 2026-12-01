import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Copy,
  Edit,
  Pause,
  Save,
  X,
} from 'lucide-react';

import { cn,copyTextToClipboard } from '@/shared/utils';
import { api } from '@/shared/api';
import { useTaskMaster } from '@/modules/task-master/context/TaskMasterContext';
import type { TaskId, TaskMasterTask, TaskReference } from '@/shared/types';

type TaskDetailModalProps = {
  task: TaskMasterTask | null;
  isOpen?: boolean;
  className?: string;
  onClose: () => void;
  onEdit?: ((task: TaskMasterTask) => void) | null;
  onStatusChange?: ((taskId: TaskId, status: string) => void) | null;
  onTaskClick?: ((task: TaskReference) => void) | null;
};

const STATUS_OPTIONS = [
  { value: 'pending' },
  { value: 'in-progress' },
  { value: 'review' },
  { value: 'done' },
  { value: 'deferred' },
  { value: 'cancelled' },
];

function getStatusIcon(status?: string) {
  if (status === 'done') return CheckCircle;
  if (status === 'in-progress') return Clock;
  if (status === 'review') return AlertCircle;
  if (status === 'deferred') return Pause;
  if (status === 'cancelled') return X;
  return Circle;
}

function getPriorityBadgeClass(priority?: string): string {
  if (priority === 'high') return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950';
  if (priority === 'medium') return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950';
  if (priority === 'low') return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950';
  return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800';
}

/** Rendered by TaskMasterPanel and NextTaskBanner to show and edit one task's full details and subtasks. */
export default function TaskDetailModal({
  task,
  isOpen = true,
  className = '',
  onClose,
  onEdit = null,
  onStatusChange = null,
  onTaskClick = null,
}: TaskDetailModalProps) {
  const { t } = useTranslation('tasks');
  const { currentProject, refreshTasks } = useTaskMaster();

  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showTestStrategy, setShowTestStrategy] = useState(false);
  const [editableTask, setEditableTask] = useState<TaskMasterTask | null>(task);

  useEffect(() => {
    setEditableTask(task);
    setIsEditMode(false);
  }, [task]);

  const StatusIcon = useMemo(() => getStatusIcon(task?.status), [task?.status]);

  if (!isOpen || !task || !editableTask) {
    return null;
  }

  const handleSaveChanges = async () => {
    if (!currentProject?.projectId) {
      return;
    }

    const updates: Record<string, string> = {};

    if (editableTask.title !== task.title) {
      updates.title = editableTask.title;
    }

    if (editableTask.description !== task.description) {
      updates.description = editableTask.description ?? '';
    }

    if (editableTask.details !== task.details) {
      updates.details = editableTask.details ?? '';
    }

    if (Object.keys(updates).length === 0) {
      setIsEditMode(false);
      return;
    }

    setIsSaving(true);
    try {
      const response = await api.taskmaster.updateTask(currentProject.projectId, task.id, updates);
      if (!response.ok) {
        const errorPayload = (await response.json()) as { message?: string };
        throw new Error(errorPayload.message ?? t('taskDetailUi.failedToUpdate'));
      }

      setIsEditMode(false);
      await refreshTasks();
      onEdit?.(editableTask);
    } catch (error) {
      console.error('Failed to save task changes:', error);
      alert(error instanceof Error ? error.message : t('taskDetailUi.failedToUpdate'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusSelect = async (nextStatus: string) => {
    if (!currentProject?.projectId || nextStatus === task.status) {
      return;
    }

    try {
      const response = await api.taskmaster.updateTask(currentProject.projectId, task.id, { status: nextStatus });
      if (!response.ok) {
        const errorPayload = (await response.json()) as { message?: string };
        throw new Error(errorPayload.message ?? t('taskDetailUi.failedToUpdateStatus'));
      }

      await refreshTasks();
      onStatusChange?.(task.id, nextStatus);
    } catch (error) {
      console.error('Failed to update task status:', error);
      alert(error instanceof Error ? error.message : t('taskDetailUi.failedToUpdateStatus'));
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 md:p-4">
      <div
        className={cn(
          'w-full md:max-w-4xl h-full md:h-[90vh] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 md:rounded-lg shadow-xl flex flex-col',
          'max-md:border-0 max-md:bg-background max-md:pt-[env(safe-area-inset-top)] max-md:shadow-none dark:max-md:bg-background',
          className,
        )}
      >
        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700 md:p-6 max-md:gap-1 max-md:border-foreground/[0.08] max-md:py-3 max-md:pl-4 max-md:pr-2 dark:max-md:border-foreground/[0.08]">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <StatusIcon className="h-6 w-6 text-blue-600 dark:text-blue-400 max-md:hidden" />
            <div className="min-w-0 flex-1">
              <button
                onClick={() => copyTextToClipboard(String(task.id))}
                className="mb-2 inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-1 text-xs text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 max-md:mb-1 max-md:rounded-full max-md:bg-muted max-md:px-2.5 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:bg-muted dark:max-md:text-muted-foreground"
                title={t('taskDetailUi.copyTaskId')}
              >
                <span>{t('taskCard.task', { id: task.id })}</span>
                <Copy className="h-3 w-3" />
              </button>

              {isEditMode ? (
                <input
                  type="text"
                  value={editableTask.title}
                  onChange={(event) => setEditableTask({ ...editableTask, title: event.target.value })}
                  className="w-full border-b-2 border-blue-500 bg-transparent text-lg font-semibold text-gray-900 focus:outline-none dark:text-white max-md:border-foreground max-md:text-[17px]"
                />
              ) : (
                <h1 className="line-clamp-2 text-lg font-semibold text-gray-900 dark:text-white md:text-xl max-md:text-[17px] max-md:leading-snug">{task.title}</h1>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 max-md:shrink-0 max-md:gap-0">
            {isEditMode ? (
              <>
                <button
                  onClick={handleSaveChanges}
                  disabled={isSaving}
                  className="rounded-md p-2 text-green-600 hover:bg-green-50 disabled:opacity-50 dark:hover:bg-green-950 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:active:bg-foreground/10 max-md:text-foreground"
                  title={t('common:buttons.save')}
                >
                  <Save className={cn('w-5 h-5', isSaving && 'animate-spin')} />
                </button>
                <button
                  onClick={() => {
                    setEditableTask(task);
                    setIsEditMode(false);
                  }}
                  disabled={isSaving}
                  className="rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:active:bg-foreground/10 max-md:text-foreground"
                  title={t('taskDetailUi.cancelEditing')}
                >
                  <X className="h-5 w-5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditMode(true)}
                className="rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:active:bg-foreground/10 max-md:text-foreground"
                title={t('taskDetailUi.editTask')}
              >
                <Edit className="h-5 w-5" />
              </button>
            )}
            <button onClick={onClose} className="rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 max-md:flex max-md:h-11 max-md:w-11 max-md:items-center max-md:justify-center max-md:rounded-full max-md:p-0 max-md:active:bg-foreground/10 max-md:text-foreground" title={t('common:buttons.close')}>
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-4 md:p-6 max-md:space-y-5 max-md:pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('taskDetailUi.status')}</label>
              <select
                value={task.status ?? 'pending'}
                onChange={(event) => {
                  void handleStatusSelect(event.target.value);
                }}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white max-md:h-12 max-md:rounded-2xl max-md:border-foreground/[0.08] max-md:bg-card max-md:px-4 max-md:text-base dark:max-md:border-foreground/[0.08] dark:max-md:bg-card"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {t(`statuses.${option.value}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('taskDetailUi.priority')}</label>
              <div className={cn('px-3 py-2 rounded-md text-sm font-medium capitalize', getPriorityBadgeClass(task.priority), 'max-md:flex max-md:h-12 max-md:items-center max-md:rounded-2xl max-md:bg-card max-md:px-4 max-md:text-[15px] max-md:text-foreground dark:max-md:bg-card dark:max-md:text-foreground')}>
                {task.priority ? t(`priorities.${task.priority}`, { defaultValue: task.priority }) : t('taskDetailUi.notSet')}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('taskDetailUi.dependencies')}</label>
              {Array.isArray(task.dependencies) && task.dependencies.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {task.dependencies.map((dependency) => (
                    <button
                      key={String(dependency)}
                      onClick={() => onTaskClick?.({ id: dependency })}
                      className="rounded bg-blue-100 px-2 py-1 text-sm text-blue-700 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-300 dark:hover:bg-blue-800 max-md:h-9 max-md:rounded-full max-md:bg-muted max-md:px-3 max-md:text-foreground dark:max-md:bg-muted dark:max-md:text-foreground"
                    >
                      <ArrowRight className="mr-1 inline h-3 w-3" />
                      {dependency}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-sm text-gray-500 dark:text-gray-400">{t('taskDetailUi.noDependencies')}</span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 max-md:text-[13px] max-md:text-muted-foreground dark:max-md:text-muted-foreground">{t('taskDetailUi.description')}</label>
            {isEditMode ? (
              <textarea
                rows={4}
                value={editableTask.description ?? ''}
                onChange={(event) => setEditableTask({ ...editableTask, description: event.target.value })}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-800 max-md:rounded-2xl max-md:border-foreground/[0.08] max-md:bg-card max-md:px-4 max-md:py-3 max-md:text-base dark:max-md:border-foreground/[0.08] dark:max-md:bg-card"
              />
            ) : (
              <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">{task.description || t('taskDetailUi.noDescription')}</p>
            )}
          </div>

          {task.details && (
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 max-md:overflow-hidden max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card dark:max-md:border-foreground/[0.08]">
              <button
                onClick={() => setShowDetails((current) => !current)}
                className="flex w-full items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 max-md:min-h-[52px] max-md:py-3 max-md:active:bg-foreground/[0.04]"
              >
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">{t('taskDetailUi.implementationDetails')}</span>
                {showDetails ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {showDetails && (
                <div className="border-t border-gray-200 p-4 dark:border-gray-700 max-md:border-foreground/[0.08] max-md:text-[15px] dark:max-md:border-foreground/[0.08]">
                  <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">{task.details}</p>
                </div>
              )}
            </div>
          )}

          {task.testStrategy && (
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 max-md:overflow-hidden max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card dark:max-md:border-foreground/[0.08]">
              <button
                onClick={() => setShowTestStrategy((current) => !current)}
                className="flex w-full items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 max-md:min-h-[52px] max-md:py-3 max-md:active:bg-foreground/[0.04]"
              >
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 max-md:text-[15px] max-md:text-foreground dark:max-md:text-foreground">{t('taskDetailUi.testStrategy')}</span>
                {showTestStrategy ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {showTestStrategy && (
                <div className="border-t border-gray-200 bg-blue-50 p-4 dark:border-gray-700 dark:bg-blue-950/30 max-md:border-foreground/[0.08] max-md:bg-transparent max-md:text-[15px] dark:max-md:border-foreground/[0.08] dark:max-md:bg-transparent">
                  <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">{task.testStrategy}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

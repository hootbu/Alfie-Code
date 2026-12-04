import { Copy, GitBranchIcon, PencilIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Dialog, DialogContent, DialogTitle } from '@/shared/ui';
import { copyTextToClipboard } from '@/shared/utils';

type UserMessageActionsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  content: string;
  onEdit?: () => void;
  onFork?: () => void;
};

export default function UserMessageActionsSheet({ open, onOpenChange, content, onEdit, onFork }: UserMessageActionsSheetProps) {
  const { t } = useTranslation('chat');

  const actions: { key: string; label: string; icon: LucideIcon; run: () => void }[] = [];
  if (onEdit) actions.push({ key: 'edit', label: t('message.editAndResend'), icon: PencilIcon, run: onEdit });
  if (onFork) actions.push({ key: 'fork', label: t('message.forkFromHere'), icon: GitBranchIcon, run: onFork });
  if (content.trim()) actions.push({ key: 'copy', label: t('copyMessage.copy'), icon: Copy, run: () => void copyTextToClipboard(content) });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="px-3 pt-1">
        <DialogTitle>{t('copyMessage.copy')}</DialogTitle>
        <p className="mx-2 mb-2 line-clamp-2 text-sm text-muted-foreground">{content}</p>
        {actions.map(({ key, label, icon: Icon, run }) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              onOpenChange(false);
              run();
            }}
            className="flex min-h-14 w-full items-center gap-4 rounded-xl px-3 text-left text-base text-foreground transition-colors active:bg-muted"
          >
            <Icon className="h-5 w-5 shrink-0 text-muted-foreground" />
            {label}
          </button>
        ))}
      </DialogContent>
    </Dialog>
  );
}

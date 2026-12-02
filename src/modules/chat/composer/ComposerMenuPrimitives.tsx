import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Check, ChevronRight } from 'lucide-react';

import { cn } from '@/shared/utils';
import type { ComposerMenuAnchor } from '@/shared/types';

/**
 * Shared shell for the composer popovers (model/effort and permissions) so both
 * menus share one surface, one heading style and one row style.
 *
 * Used by chat's ComposerModelMenu and ComposerPermissionMenu.
 */
export function ComposerMenuSurface({
  anchor,
  menuRef,
  ariaLabel,
  children,
  className,
  slot,
}: {
  anchor: ComposerMenuAnchor;
  menuRef: Ref<HTMLDivElement>;
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  slot?: string;
}) {
  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={ariaLabel}
      data-slot={slot}
      className={cn('fixed z-[100] min-w-48 overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-xl max-md:!left-3 max-md:!right-3 max-md:!max-w-none max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card max-md:p-2 max-md:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.25)] land:!left-[max(0.75rem,calc(50%-20rem))] land:!right-[max(0.75rem,calc(50%-20rem))]', className)}
      style={{
        right: anchor.right,
        bottom: anchor.bottom,
        maxHeight: anchor.maxHeight,
        maxWidth: anchor.maxWidth,
      }}
    >
      {children}
    </div>
  );
}

/** Used by chat's ComposerModelMenu and ComposerPermissionMenu to label a section of the popover. */
export function ComposerMenuHeading({ children }: { children: ReactNode }) {
  return (
    <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium text-muted-foreground max-md:px-3 max-md:pb-2 max-md:pt-2 max-md:text-[13px] max-md:font-normal">{children}</p>
  );
}

/** Used by chat's ComposerModelMenu to divide its model and effort sections. */
export function ComposerMenuSeparator({ className }: { className?: string }) {
  return <div className={cn('my-1 h-px bg-border max-md:mx-3 max-md:my-1.5 max-md:bg-foreground/[0.08]', className)} aria-hidden />;
}

/**
 * Used by chat's ComposerModelMenu and ComposerPermissionMenu to render one
 * selectable row with its checked state, and by ComposerSendMenu for rows
 * that can be disabled or need the destructive (Stop / Send anyway) styling.
 */
export function ComposerMenuItem({
  label,
  description,
  icon,
  isSelected,
  onSelect,
  role = 'menuitemradio',
  trailing,
  className,
  disabled = false,
  destructive = false,
}: {
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  isSelected: boolean;
  onSelect: () => void;
  role?: 'menuitemradio' | 'menuitem';
  trailing?: ReactNode;
  className?: string;
  /** Row cannot be selected; dimmed and marked `disabled`/`aria-disabled`. Defaults off for the model/permission/schedule menus. */
  disabled?: boolean;
  /** Destructive styling (red text) for rows like Stop or Send anyway. Defaults off for the model/permission/schedule menus. */
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={role === 'menuitemradio' ? isSelected : undefined}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onSelect}
      className={cn(
        'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors max-md:min-h-[52px] max-md:gap-3 max-md:rounded-2xl max-md:px-3 max-md:py-3 max-md:text-[15px]',
        isSelected && !disabled && 'max-md:bg-foreground/[0.06]',
        disabled
          ? 'cursor-not-allowed opacity-50'
          : 'hover:bg-accent focus-visible:bg-accent focus-visible:outline-none max-md:hover:bg-foreground/[0.06] max-md:focus-visible:bg-foreground/[0.06]',
        destructive ? 'text-destructive' : isSelected ? 'text-foreground' : 'text-foreground/90',
        className,
      )}
    >
      {icon && <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center max-md:h-5 max-md:w-5">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate leading-5 max-md:leading-6">{label}</span>
        {description && (
          <span className="mt-0.5 block text-xs leading-4 text-muted-foreground max-md:text-[13px] max-md:leading-[18px]">{description}</span>
        )}
      </span>
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center max-md:h-6 max-md:w-auto max-md:min-w-5">
        {trailing ?? (isSelected ? <Check className="h-3.5 w-3.5 text-foreground max-md:h-[18px] max-md:w-[18px]" /> : null)}
      </span>
    </button>
  );
}

type ComposerMenuRowProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: ReactNode;
  label: ReactNode;
  value?: ReactNode;
  valueClassName?: string;
  opensMenu?: boolean;
};

export const ComposerMenuRow = forwardRef<HTMLButtonElement, ComposerMenuRowProps>(
  ({ icon, label, value, valueClassName, opensMenu = false, className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      role="menuitem"
      className={cn(
        'flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] text-foreground active:bg-foreground/[0.06] disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center [&_svg]:h-5 [&_svg]:w-5">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {value !== undefined && value !== null && (
        <span className={cn('max-w-[45%] shrink-0 truncate text-muted-foreground', valueClassName)}>{value}</span>
      )}
      {opensMenu && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
    </button>
  ),
);
ComposerMenuRow.displayName = 'ComposerMenuRow';

import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { PlusIcon } from 'lucide-react';

import { ComposerMenuSurface } from '@/modules/chat/composer/ComposerMenuPrimitives';
import { useComposerMenuAnchor } from '@/modules/chat/hooks/useComposerMenuAnchor';

type ComposerMobileMenuProps = {
  children: (close: () => void) => ReactNode;
};

export default function ComposerMobileMenu({ children }: ComposerMobileMenuProps) {
  const { t } = useTranslation('chat');
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const { triggerRef, menuRef, anchor, updateAnchor } = useComposerMenuAnchor(
    isOpen,
    close,
    undefined,
    '[data-slot="composer-box"]',
  );
  const label = t('input.moreOptions', { defaultValue: 'More options' });

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          updateAnchor();
          setIsOpen((current) => !current);
        }}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="absolute bottom-1.5 left-1.5 z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground active:bg-foreground/10 md:hidden"
      >
        <PlusIcon className={`h-5 w-5 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`} strokeWidth={2.2} />
      </button>

      {isOpen && anchor && createPortal(
        <ComposerMenuSurface
          anchor={anchor}
          menuRef={menuRef}
          ariaLabel={label}
          slot="composer-tools"
          className="has-[[aria-expanded=true]]:pointer-events-none has-[[aria-expanded=true]]:opacity-0 land:grid land:grid-cols-2 land:gap-x-2"
        >
          {children(close)}
        </ComposerMenuSurface>,
        document.body,
      )}
    </>
  );
}

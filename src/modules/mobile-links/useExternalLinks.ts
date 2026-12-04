import { useEffect } from 'react';

type BrowserPlugin = {
  open: (options: { url: string }) => Promise<void>;
};

type CapacitorWindow = Window & { Capacitor?: { Plugins?: { Browser?: BrowserPlugin } } };

const isOutsideApp = (url: URL) => {
  if (url.origin !== window.location.origin) return true;
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/api/')) return false;
  return url.pathname.startsWith('/proto/') || /\.[a-z0-9]{2,5}$/i.test(url.pathname);
};

export function useExternalLinks() {
  useEffect(() => {
    const browser = (window as CapacitorWindow).Capacitor?.Plugins?.Browser;
    if (!browser) return;

    const handleClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.hasAttribute('download')) return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (!/^https?:$/.test(url.protocol) || !isOutsideApp(url)) return;
      event.preventDefault();
      event.stopPropagation();
      void browser.open({ url: url.toString() });
    };

    const handleDragStart = (event: DragEvent) => {
      if ((event.target as Element | null)?.closest?.('a[href]')) event.preventDefault();
    };

    document.addEventListener('click', handleClick, true);
    document.addEventListener('dragstart', handleDragStart, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('dragstart', handleDragStart, true);
    };
  }, []);
}

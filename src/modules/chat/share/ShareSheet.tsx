import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Download, Loader2, Share2, X } from 'lucide-react';
import { toPng } from 'html-to-image';

import { cn } from '@/shared/utils';
import type { ChatMessage } from '@/shared/types';
import { SHARE_CARD_BACKGROUNDS, ShareCard } from '@/modules/chat/share/ShareCard';
import type { ShareCardBackground, ShareCardStyle } from '@/modules/chat/share/ShareCard';

type ShareSheetProps = {
  messages: ChatMessage[];
  projectName: string;
  sessionName: string;
  onClose: () => void;
};

type FilesystemPlugin = {
  writeFile: (options: { path: string; data: string; directory: string; recursive?: boolean }) => Promise<{ uri: string }>;
};

type SharePlugin = {
  share: (options: { files?: string[]; dialogTitle?: string }) => Promise<unknown>;
};

type CapacitorWindow = Window & {
  Capacitor?: { Plugins?: { Filesystem?: FilesystemPlugin; Share?: SharePlugin } };
};

const EXPORT_WIDTH = 1080;
const CARD_WIDTH = 340;

const nativePlugins = () => (window as CapacitorWindow).Capacitor?.Plugins;

const downloadDataUrl = (dataUrl: string, fileName: string) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  link.click();
};

export default function ShareSheet({ messages, projectName, sessionName, onClose }: ShareSheetProps) {
  const { t, i18n } = useTranslation('chat');
  const cardRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<ShareCardStyle>('chat');
  const [background, setBackground] = useState<ShareCardBackground>('clay');
  const [busyAction, setBusyAction] = useState<'save' | 'share' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const lastTimestamp = messages[messages.length - 1]?.timestamp;
  const dateLabel = lastTimestamp
    ? new Date(lastTimestamp).toLocaleString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '';

  const renderPng = async () => {
    if (!cardRef.current) return null;
    return toPng(cardRef.current, { pixelRatio: EXPORT_WIDTH / CARD_WIDTH, cacheBust: true });
  };

  const run = async (action: 'save' | 'share') => {
    setBusyAction(action);
    setNotice(null);
    try {
      const dataUrl = await renderPng();
      if (!dataUrl) return;
      const fileName = `claude-${Date.now()}.png`;
      const base64 = dataUrl.split(',')[1];
      const plugins = nativePlugins();

      if (action === 'save') {
        if (plugins?.Filesystem) {
          await plugins.Filesystem.writeFile({ path: `Claude/${fileName}`, data: base64, directory: 'DOCUMENTS', recursive: true });
          setNotice(t('share.saved', { defaultValue: 'Saved to Documents/Claude' }));
        } else {
          downloadDataUrl(dataUrl, fileName);
        }
        return;
      }

      if (plugins?.Filesystem && plugins.Share) {
        const { uri } = await plugins.Filesystem.writeFile({ path: fileName, data: base64, directory: 'CACHE' });
        await plugins.Share.share({ files: [uri], dialogTitle: t('share.title', { defaultValue: 'Share' }) });
        return;
      }

      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
      } else {
        downloadDataUrl(dataUrl, fileName);
      }
    } catch (error) {
      if (!(error instanceof Error && /cancel/i.test(error.message))) {
        setNotice(t('share.failed', { defaultValue: 'Could not create the image' }));
      }
    } finally {
      setBusyAction(null);
    }
  };

  const backgrounds: ShareCardBackground[] = ['clay', 'night', 'sand'];

  return createPortal(
    <div className="fixed inset-0 z-[80] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={t('share.title', { defaultValue: 'Share' })}>
      <button type="button" aria-label={t('share.close', { defaultValue: 'Close' })} className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative flex max-h-[calc(100dvh-4rem)] flex-col rounded-t-[28px] bg-background land:absolute land:inset-0 land:grid land:max-h-none land:grid-cols-[minmax(0,1fr)_360px] land:grid-rows-[auto_auto_minmax(0,1fr)_auto] land:rounded-none">
        <div className="mx-auto mb-1 mt-2.5 h-1 w-10 rounded-full bg-muted-foreground/30 land:hidden" aria-hidden="true" />
        <div className="flex items-center py-1 pl-5 pr-2 land:col-start-2 land:row-start-1">
          <h2 className="flex-1 text-xl font-semibold text-foreground">{t('share.title', { defaultValue: 'Share' })}</h2>
          <button type="button" onClick={onClose} aria-label={t('share.close', { defaultValue: 'Close' })} className="flex h-11 w-11 items-center justify-center rounded-full text-foreground active:bg-foreground/10">
            <X className="h-[22px] w-[22px]" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 justify-center overflow-y-auto px-5 py-2 land:col-start-1 land:row-span-4 land:row-start-1 land:bg-card">
          <div className="my-auto">
            <ShareCard
              ref={cardRef}
              messages={messages}
              style={style}
              background={background}
              projectName={projectName}
              sessionName={sessionName}
              dateLabel={dateLabel}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 px-5 pt-2.5 land:col-start-2 land:row-start-2">
          <div className="flex rounded-full bg-card p-1">
            {(['chat', 'quote'] as ShareCardStyle[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStyle(option)}
                className={cn(
                  'h-9 flex-1 rounded-full text-sm font-medium',
                  style === option ? 'bg-muted text-foreground' : 'text-muted-foreground',
                )}
              >
                {option === 'chat'
                  ? t('share.styleChat', { defaultValue: 'Chat' })
                  : t('share.styleQuote', { defaultValue: 'Quote' })}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="flex-1 text-sm text-muted-foreground">{t('share.background', { defaultValue: 'Background' })}</span>
            {backgrounds.map((option) => (
              <button
                key={option}
                type="button"
                aria-label={t(`share.backgrounds.${option}`, { defaultValue: option })}
                aria-pressed={background === option}
                onClick={() => setBackground(option)}
                className={cn(
                  'h-8 w-8 rounded-full ring-1 ring-inset ring-white/15',
                  background === option && 'outline outline-2 outline-offset-2 outline-foreground',
                )}
                style={{ background: SHARE_CARD_BACKGROUNDS[option] }}
              />
            ))}
          </div>
        </div>

        {notice && <p className="px-5 pt-3 text-center text-[13px] text-muted-foreground land:col-start-2 land:row-start-3 land:self-end" role="status">{notice}</p>}

        <div className="flex gap-2.5 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3.5 land:col-start-2 land:row-start-4 land:pb-4">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void run('save')}
            className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-muted text-[15px] font-semibold text-foreground disabled:opacity-60"
          >
            {busyAction === 'save' ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <Download className="h-[18px] w-[18px]" />}
            {t('share.save', { defaultValue: 'Save' })}
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void run('share')}
            className="flex h-[52px] flex-[1.6] items-center justify-center gap-2 rounded-full bg-foreground text-[15px] font-semibold text-background disabled:opacity-60"
          >
            {busyAction === 'share' ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : <Share2 className="h-[18px] w-[18px]" />}
            {t('share.share', { defaultValue: 'Share' })}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

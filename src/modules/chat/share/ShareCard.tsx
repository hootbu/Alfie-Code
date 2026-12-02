import { forwardRef } from 'react';
import type { ReactNode } from 'react';

import type { ChatMessage } from '@/shared/types';

export type ShareCardStyle = 'chat' | 'quote';
export type ShareCardBackground = 'clay' | 'night' | 'sand';

type ShareCardProps = {
  messages: ChatMessage[];
  style: ShareCardStyle;
  background: ShareCardBackground;
  projectName: string;
  sessionName: string;
  dateLabel: string;
};

const BACKGROUNDS: Record<ShareCardBackground, string> = {
  clay: 'linear-gradient(155deg, #e0a283, #c8694a 55%, #9e4a33)',
  night: 'linear-gradient(155deg, #2a2d36, #15161b)',
  sand: 'linear-gradient(155deg, #f1e9dc, #dccbb0)',
};

const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

const LOGO_MARKUP =
  '<rect x="18" y="18" width="72" height="72" fill="#141414"/><g transform="translate(13.75 11.650000000000006) scale(0.7)"><path d="M39 52H49L50.5 62L51.5 68C53 71.5 57 73.6 62 75.5C69 78.2 73 82.5 74 90C74.6 96 74.8 104 73.5 112L72 170H2C3 100 11 83 24 76.5C30 73.7 35 71.8 36.5 68L37.5 62Z" fill="#edebe7"/><path d="M38 55.5C40 59.3 42 60.9 44 60.9C46 60.9 48 59.3 50 55.5" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/><path d="M34.2 37.5C31.2 35.4 29.9 38.4 30.8 42C31.5 44.8 33.2 46.2 34.8 45.2Z" fill="#edebe7"/><g transform="translate(88 0) scale(-1 1)"><path d="M34.2 37.5C31.2 35.4 29.9 38.4 30.8 42C31.5 44.8 33.2 46.2 34.8 45.2Z" fill="#edebe7"/></g><path d="M44 17.5C51.2 17.5 55.3 23.3 55.5 31C55.6 36 55.1 40.5 54.3 44.5C53.2 50.5 50.8 55 47.6 57.6C45.5 59.3 42.5 59.3 40.4 57.6C37.2 55 34.8 50.5 33.7 44.5C32.9 40.5 32.4 36 32.5 31C32.7 23.3 36.8 17.5 44 17.5Z" fill="#edebe7"/><path d="M32.3 27.5C34.6 29.5 35.4 33 35 38.5C34.3 37.2 33.4 36.8 32.3 36.8Z" fill="#141414"/><g transform="translate(88 0) scale(-1 1)"><path d="M32.3 27.5C34.6 29.5 35.4 33 35 38.5C34.3 37.2 33.4 36.8 32.3 36.8Z" fill="#141414"/></g><path d="M36.6 34C38 31.6 40.8 31.1 42.8 32.7C40.7 32.7 38.5 33 36.6 34Z" fill="#141414"/><path d="M51.6 32.8C50.2 30.2 47.2 29.7 45.2 31.7C47.4 31.5 49.6 31.8 51.6 32.8Z" fill="#141414"/><path d="M37.2 36.6C38.6 38.5 41 38.5 42.2 37" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.35"/><g transform="translate(88 0) scale(-1 1)"><path d="M37.2 36.6C38.6 38.5 41 38.5 42.2 37" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.35"/></g><path d="M44.7 36C44.2 39.8 42.3 43.4 41.3 45.8C40.9 47.2 42.3 47.7 44.3 47.5C45.8 47.5 46.7 47.1 47 46.4C45.7 46.6 44 46.4 43 45.9C44.1 43.2 45 39.8 44.7 36Z" fill="#141414"/><path d="M44 49.7C41.8 48.7 38.8 49.6 36.8 52.5C39.4 52.3 42.5 52 44 50.9C45.5 52 48.6 52.3 51.2 52.5C49.2 49.6 46.2 48.7 44 49.7Z" fill="#141414"/><path d="M42.2 54.5C43.4 55.1 44.6 55.1 45.8 54.5" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.1"/><path d="M37.3 62.5L36.4 69.2L43.6 73" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M35.8 70.5C35.6 80 38.5 91 44 101" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/><path d="M36.8 81L31.6 79.6L34 86" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><g transform="translate(88 0) scale(-1 1)"><path d="M37.3 62.5L36.4 69.2L43.6 73" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path d="M35.8 70.5C35.6 80 38.5 91 44 101" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/><path d="M36.8 81L31.6 79.6L34 86" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></g><path d="M44 101V170" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/><circle cx="44" cy="84" r="1.1" fill="#141414"/><circle cx="44" cy="91" r="1.1" fill="#141414"/><path d="M18 92C20.5 100 21 108 20.5 170" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/><path d="M62 90C62.8 96 62.8 103 62 110V170" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/><path d="M65.5 97.5L75.8 86.6L84 94.3C80 101 75.5 107.5 70.5 111.5C66 114.5 61.5 111.5 61.8 106C62 102.5 63.5 99.8 65.5 97.5Z" fill="#edebe7" stroke="#141414" stroke-width="1.9" stroke-linejoin="round"/><path d="M66.5 104C68.5 104.5 70.5 104 72 102.6" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.3"/><path d="M76.7 85.7L78.9 83.4L87 91L84.9 93.4Z" fill="#edebe7"/><path d="M79.9 82.9C80.5 82.6 81 82.5 81.8 82.5H98.2C100.6 82.5 100.8 84.9 98.5 85.4C98.3 86.7 97.2 87.3 95.8 87.4C95.2 88.7 93.8 89.2 92.4 89C90.9 90 89.3 90.3 87.7 90.2Z" fill="#edebe7"/><path d="M98.4 85.4C95.5 85.8 92.5 85.7 89.8 85.1M95.7 87.4C93.5 87.7 91 87.6 88.8 87.1" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width=".95"/><path d="M69.2 95.2L76.6 87.4L83.2 93.7C83.4 101 84.8 109 87.5 117C85 116.8 82.4 115.6 80.6 113.8C79.6 117 77.8 119.6 75.6 121.6C73.6 119 72.6 116 72.3 113C71.2 114.6 69.8 115.7 68 116.2C69.6 109.5 70 102 69.2 95.2Z" fill="#edebe7" stroke="#141414" stroke-width="1.5" stroke-linejoin="round"/><path d="M74.2 92.5C73.3 99 72.6 106 72.3 113M79.6 92.8C79.4 100 79.8 107 80.6 113.8" fill="none" stroke="#141414" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.2"/><g transform="translate(61 45.5) scale(0.5)"><path d="M30 66C30 50 40 40 54 40C68 40 78 50 78 66Z" fill="#edebe7"/><rect x="25" y="67" width="58" height="6" rx="3" fill="#edebe7"/><circle cx="54" cy="34" r="5" fill="#d97757"/></g><g transform="translate(44 71.8)"><path d="M-1.3-.6C-3.6-3.2-6.8-4.6-9.2-4.3C-8.3-1.6-8.3 1.8-9.2 4.5C-6.6 4.7-3.6 3-1.3 .8Z M1.3-.6C3.6-3.2 6.8-4.6 9.2-4.3C8.3-1.6 8.3 1.8 9.2 4.5C6.6 4.7 3.6 3 1.3 .8Z" fill="#d97757" stroke="#141414" stroke-width="1"/><rect x="-2" y="-2.2" width="4" height="4.6" rx="1.5" fill="#d97757" stroke="#141414" stroke-width=".9"/></g></g>';

function LogoMark({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="18 18 72 72"
      style={{ borderRadius: size / 4, flexShrink: 0 }}
      dangerouslySetInnerHTML={{ __html: LOGO_MARKUP }}
    />
  );
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={key} style={{ fontFamily: MONO, fontSize: '0.9em', padding: '1px 4px', borderRadius: 4, background: '#2b2b2b' }}>
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function renderContent(content: string): ReactNode[] {
  return content.split(/```[^\n]*\n?([\s\S]*?)```/g).map((block, index) => {
    if (index % 2 === 1) {
      return (
        <pre
          key={index}
          style={{ margin: '6px 0 0', padding: '9px 10px', borderRadius: 9, background: '#0c0c0c', fontFamily: MONO, fontSize: 10, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
        >
          {block.replace(/\n$/, '')}
        </pre>
      );
    }
    return block
      .trim()
      .split(/\n{2,}/)
      .filter(Boolean)
      .map((paragraph, paragraphIndex) => (
        <p key={`${index}-${paragraphIndex}`} style={{ margin: paragraphIndex === 0 ? 0 : '8px 0 0', whiteSpace: 'pre-wrap' }}>
          {renderInline(paragraph, `${index}-${paragraphIndex}`)}
        </p>
      ));
  });
}

const messageText = (message: ChatMessage) => String(message.content ?? '');

export const ShareCard = forwardRef<HTMLDivElement, ShareCardProps>(function ShareCard(
  { messages, style, background, projectName, sessionName, dateLabel },
  ref,
) {
  const isSand = background === 'sand';
  const question = messages.find((message) => message.type === 'user');
  const answers = messages.filter((message) => message.type !== 'user');

  return (
    <div
      ref={ref}
      style={{ width: 340, padding: '24px 20px 34px', borderRadius: 18, position: 'relative', background: BACKGROUNDS[background], fontFamily: 'Roboto, -apple-system, BlinkMacSystemFont, system-ui, sans-serif' }}
    >
      <div
        className="overflow-hidden"
        style={{ borderRadius: 14, background: '#141414', color: '#edebe7', boxShadow: isSand ? '0 18px 40px -14px rgba(80,50,20,.35)' : '0 18px 40px -12px rgba(0,0,0,.45)' }}
      >
        {style === 'chat' ? (
          <>
            <div style={{ height: 30, display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
              {[0, 1, 2].map((dot) => (
                <span key={dot} style={{ width: 9, height: 9, borderRadius: '50%', background: 'rgba(255,255,255,.18)' }} />
              ))}
              <span style={{ marginLeft: 8, fontSize: 10.5, color: 'rgba(237,235,231,.55)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {projectName} · {sessionName}
              </span>
            </div>
            <div style={{ padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {messages.map((message, index) =>
                message.type === 'user' ? (
                  <div
                    key={index}
                    style={{ alignSelf: 'flex-end', maxWidth: '85%', padding: '7px 11px', borderRadius: '14px 14px 4px 14px', background: '#2b2b2b', fontSize: 11.5, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}
                  >
                    {messageText(message)}
                  </div>
                ) : (
                  <div key={index} style={{ fontSize: 11.5, lineHeight: 1.55 }}>
                    {renderContent(messageText(message))}
                  </div>
                ),
              )}
            </div>
          </>
        ) : (
          <div style={{ padding: '16px 16px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 34, height: 34, borderRadius: '50%', overflow: 'hidden', display: 'flex' }}>
                <LogoMark size={34} />
              </span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Claude</div>
                <div style={{ fontSize: 11, color: 'rgba(237,235,231,.55)' }}>{projectName}</div>
              </div>
            </div>
            {question && (
              <div style={{ marginTop: 12, paddingLeft: 10, borderLeft: '2px solid rgba(255,255,255,.15)', fontSize: 11.5, lineHeight: 1.45, color: 'rgba(237,235,231,.7)', whiteSpace: 'pre-wrap' }}>
                {messageText(question)}
              </div>
            )}
            <div style={{ marginTop: 10, fontSize: 14.5, lineHeight: 1.45, letterSpacing: '-0.1px' }}>
              {answers.map((message, index) => (
                <div key={index} style={{ marginTop: index === 0 ? 0 : 12 }}>
                  {renderContent(messageText(message))}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,.07)', fontSize: 10.5, color: 'rgba(237,235,231,.5)' }}>
              {dateLabel}
            </div>
          </div>
        )}
      </div>
      <div
        style={{ position: 'absolute', right: 14, bottom: 11, display: 'flex', alignItems: 'center', gap: 5, fontSize: 8.5, fontWeight: 500, lineHeight: 1, color: isSand ? 'rgba(40,28,16,.55)' : 'rgba(255,255,255,.72)' }}
      >
        <LogoMark size={12} />
        Created by Emir Yorgun
      </div>
    </div>
  );
});

export const SHARE_CARD_BACKGROUNDS = BACKGROUNDS;

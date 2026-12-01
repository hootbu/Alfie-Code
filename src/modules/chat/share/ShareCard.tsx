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

function LogoMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 108 108" style={{ borderRadius: size / 4, flexShrink: 0 }}>
      <rect width="108" height="108" fill="#141414" />
      <path d="M30 66C30 50 40 40 54 40C68 40 78 50 78 66Z" fill="#edebe7" />
      <rect x="25" y="67" width="58" height="6" rx="3" fill="#edebe7" />
      <circle cx="54" cy="34" r="5" fill="#d97757" />
    </svg>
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

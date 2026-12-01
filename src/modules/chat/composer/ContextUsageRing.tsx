import { memo } from 'react';
import { useTranslation } from 'react-i18next';

type ContextUsageRingProps = {
  usage: Record<string, unknown> | null;
  onClick?: () => void;
};

const RADIUS = 11;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const readContextPercent = (usage: Record<string, unknown> | null): number | null => {
  const used = Number(usage?.used);
  const total = Number(usage?.total);
  if (!Number.isFinite(used) || !Number.isFinite(total) || total <= 0) return null;
  return Math.min(100, Math.max(0, Math.round((used / total) * 100)));
};

const toneFor = (percent: number) => (percent >= 90 ? '#ef4444' : percent >= 70 ? '#d97757' : 'currentColor');

function ContextUsageRing({ usage, onClick }: ContextUsageRingProps) {
  const { t } = useTranslation('chat');
  const percent = readContextPercent(usage);
  if (percent === null) return null;
  const tone = toneFor(percent);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t('context.ringLabel', { percent, defaultValue: 'Context {{percent}}% full' })}
      className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground active:bg-foreground/10 md:hidden"
    >
      <svg width="30" height="30" viewBox="0 0 30 30" className="-rotate-90">
        <circle cx="15" cy="15" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
        <circle
          cx="15"
          cy="15"
          r={RADIUS}
          fill="none"
          stroke={tone}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
        />
      </svg>
      <span className="absolute text-[9px] font-semibold tabular-nums" style={{ color: percent >= 70 ? tone : undefined }}>
        {percent}
      </span>
    </button>
  );
}

export default memo(ContextUsageRing);

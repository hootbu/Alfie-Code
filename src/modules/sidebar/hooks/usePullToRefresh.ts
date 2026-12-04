import { useEffect, useRef, useState } from 'react';

import { haptic } from '@/shared/utils';

const LOCK_DISTANCE_PX = 10;
const TRIGGER_DISTANCE_PX = 64;
const HOLD_DISTANCE_PX = 52;
const MAX_DISTANCE_PX = 110;

const resist = (distance: number): number => MAX_DISTANCE_PX * (1 - Math.exp(-distance / (MAX_DISTANCE_PX * 2.2)));

export function usePullToRefresh(enabled: boolean, isRefreshing: boolean, onRefresh: () => void) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const [isHolding, setIsHolding] = useState(false);
  const paintRef = useRef<(offset: number, animate: boolean) => void>(() => undefined);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!enabled || !scroller) return;

    let startX = 0;
    let startY = 0;
    let state: 'idle' | 'pending' | 'pulling' | 'ignored' = 'idle';
    let armed = false;

    const paint = (offset: number, animate: boolean) => {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      const transition = animate && !reducedMotion ? 'transform 280ms cubic-bezier(0.2, 0.9, 0.3, 1)' : 'none';
      scroller.style.transition = transition;
      scroller.style.transform = offset ? `translate3d(0, ${offset}px, 0)` : '';
      const indicator = indicatorRef.current;
      if (indicator) {
        indicator.style.transition = animate && !reducedMotion ? `${transition}, opacity 200ms ease` : 'none';
        indicator.style.opacity = String(Math.min(1, offset / HOLD_DISTANCE_PX));
        indicator.style.transform = `translate3d(0, ${Math.max(0, offset - 40)}px, 0) rotate(${offset * 3}deg)`;
      }
    };
    paintRef.current = paint;

    const handleStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || scroller.scrollTop > 0) {
        state = 'ignored';
        return;
      }
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
      state = 'pending';
      armed = false;
    };

    const handleMove = (event: TouchEvent) => {
      if (state === 'idle' || state === 'ignored') return;
      const dx = event.touches[0].clientX - startX;
      const dy = event.touches[0].clientY - startY;

      if (state === 'pending') {
        if (dy > 0 && dy > Math.abs(dx) && event.cancelable) event.preventDefault();
        if (Math.max(Math.abs(dx), Math.abs(dy)) < LOCK_DISTANCE_PX) return;
        if (dy <= 0 || Math.abs(dx) >= dy || scroller.scrollTop > 0) {
          state = 'ignored';
          return;
        }
        state = 'pulling';
      }

      if (event.cancelable) event.preventDefault();
      const offset = resist(Math.max(0, dy - LOCK_DISTANCE_PX));
      paint(offset, false);
      const nextArmed = offset >= TRIGGER_DISTANCE_PX;
      if (nextArmed && !armed) haptic('light');
      armed = nextArmed;
    };

    const handleEnd = () => {
      if (state === 'pulling') {
        if (armed) {
          paint(HOLD_DISTANCE_PX, true);
          setIsHolding(true);
          onRefreshRef.current();
        } else {
          paint(0, true);
        }
      }
      state = 'idle';
      armed = false;
    };

    scroller.addEventListener('touchstart', handleStart, { passive: true });
    scroller.addEventListener('touchmove', handleMove, { passive: false });
    scroller.addEventListener('touchend', handleEnd);
    scroller.addEventListener('touchcancel', handleEnd);
    return () => {
      scroller.removeEventListener('touchstart', handleStart);
      scroller.removeEventListener('touchmove', handleMove);
      scroller.removeEventListener('touchend', handleEnd);
      scroller.removeEventListener('touchcancel', handleEnd);
      scroller.style.transform = '';
      scroller.style.transition = '';
    };
  }, [enabled]);

  useEffect(() => {
    if (!isHolding || isRefreshing) return;
    const timer = window.setTimeout(() => {
      setIsHolding(false);
      paintRef.current(0, true);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [isHolding, isRefreshing]);

  return { scrollRef, indicatorRef, isHolding };
}

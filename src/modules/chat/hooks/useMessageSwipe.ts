import { useEffect, useRef } from 'react';

import { haptic } from '@/shared/utils';

const LOCK_DISTANCE_PX = 10;
const TRIGGER_DISTANCE_PX = 64;
const LONG_PRESS_MS = 400;

const resist = (distance: number): number =>
  distance <= TRIGGER_DISTANCE_PX
    ? distance * 0.8
    : TRIGGER_DISTANCE_PX * 0.8 + (distance - TRIGGER_DISTANCE_PX) * 0.25;

const startsInHorizontalScroller = (target: EventTarget | null, boundary: HTMLElement): boolean => {
  let node = target instanceof Element ? target : null;
  while (node && node !== boundary) {
    if (node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).overflowX !== 'visible') return true;
    node = node.parentElement;
  }
  return false;
};

export function useMessageSwipe(enabled: boolean, onTrigger: () => void) {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const iconRef = useRef<HTMLDivElement | null>(null);
  const onTriggerRef = useRef(onTrigger);
  onTriggerRef.current = onTrigger;

  useEffect(() => {
    const target = targetRef.current;
    if (!enabled || !target) return;

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let state: 'idle' | 'pending' | 'swiping' | 'ignored' = 'idle';
    let armed = false;

    const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const paint = (offset: number, animate: boolean) => {
      const transition = animate && !reducedMotion() ? 'transform 260ms cubic-bezier(0.2, 0.9, 0.3, 1.15), opacity 200ms ease' : 'none';
      target.style.transition = transition;
      target.style.transform = offset ? `translate3d(${-offset}px, 0, 0)` : '';
      const icon = iconRef.current;
      if (icon) {
        icon.style.transition = transition;
        icon.style.opacity = String(Math.min(1, offset / (TRIGGER_DISTANCE_PX * 0.8)));
        icon.style.transform = `translateY(-50%) scale(${offset >= TRIGGER_DISTANCE_PX * 0.8 ? 1.15 : 0.85})`;
      }
    };

    const reset = () => {
      if (state === 'swiping') paint(0, true);
      state = 'idle';
      armed = false;
    };

    const handleStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        reset();
        return;
      }
      const touch = event.touches[0];
      const selection = window.getSelection();
      state = selection && !selection.isCollapsed && selection.toString().trim() ? 'ignored'
        : startsInHorizontalScroller(event.target, target) ? 'ignored'
          : 'pending';
      startX = touch.clientX;
      startY = touch.clientY;
      startTime = event.timeStamp;
      armed = false;
    };

    const handleMove = (event: TouchEvent) => {
      if (state === 'idle' || state === 'ignored') return;
      const touch = event.touches[0];
      const dx = startX - touch.clientX;
      const dy = touch.clientY - startY;

      if (state === 'pending') {
        if (Math.abs(dx) > Math.abs(dy) && dx > 0 && event.cancelable) event.preventDefault();
        if (Math.max(Math.abs(dx), Math.abs(dy)) < LOCK_DISTANCE_PX) return;
        if (event.timeStamp - startTime > LONG_PRESS_MS || Math.abs(dy) >= Math.abs(dx) || dx <= 0) {
          state = 'ignored';
          return;
        }
        state = 'swiping';
        if (iconRef.current) iconRef.current.style.top = `${startY - target.getBoundingClientRect().top}px`;
      }

      if (event.cancelable) event.preventDefault();
      const distance = Math.max(0, dx);
      paint(resist(distance), false);
      const nextArmed = distance >= TRIGGER_DISTANCE_PX;
      if (nextArmed && !armed) haptic('light');
      armed = nextArmed;
    };

    const handleEnd = () => {
      const shouldTrigger = state === 'swiping' && armed;
      reset();
      if (shouldTrigger) onTriggerRef.current();
    };

    const handleContextMenu = () => {
      if (state === 'pending') state = 'ignored';
    };

    target.addEventListener('touchstart', handleStart, { passive: true });
    target.addEventListener('touchmove', handleMove, { passive: false });
    target.addEventListener('touchend', handleEnd);
    target.addEventListener('touchcancel', reset);
    target.addEventListener('contextmenu', handleContextMenu);
    return () => {
      target.removeEventListener('touchstart', handleStart);
      target.removeEventListener('touchmove', handleMove);
      target.removeEventListener('touchend', handleEnd);
      target.removeEventListener('touchcancel', reset);
      target.removeEventListener('contextmenu', handleContextMenu);
      target.style.transform = '';
      target.style.transition = '';
    };
  }, [enabled]);

  return { targetRef, iconRef };
}

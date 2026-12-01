import { useCallback, useSyncExternalStore } from 'react';

type ReadState = {
  baseline: number;
  viewed: Record<string, number>;
};

const STORAGE_KEY = 'sessionReadState';
const listeners = new Set<() => void>();

const loadState = (): ReadState => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as ReadState | null;
    if (parsed && typeof parsed.baseline === 'number' && parsed.viewed && typeof parsed.viewed === 'object') {
      return parsed;
    }
  } catch {
    return { baseline: Date.now(), viewed: {} };
  }
  const fresh = { baseline: Date.now(), viewed: {} };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
};

let state: ReadState | null = null;

const getSnapshot = (): ReadState => {
  if (!state) state = loadState();
  return state;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const toTime = (value: unknown): number => {
  if (!value) return 0;
  const time = new Date(value as string | number | Date).getTime();
  return Number.isFinite(time) ? time : 0;
};

export const markSessionViewed = (sessionId: string) => {
  const current = getSnapshot();
  state = { ...current, viewed: { ...current.viewed, [sessionId]: Date.now() } };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
};

export function useSessionReadState() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);
  const isUnread = useCallback(
    (sessionId: string, lastActivity: unknown) => {
      const activityTime = toTime(lastActivity);
      return activityTime > (snapshot.viewed[sessionId] ?? snapshot.baseline);
    },
    [snapshot],
  );
  return { isUnread };
}

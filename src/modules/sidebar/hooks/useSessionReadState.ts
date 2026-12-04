import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';

type ReadState = {
  baseline: number;
  viewed: Record<string, number>;
  ran?: Record<string, number>;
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

const commit = (next: ReadState) => {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
};

export const markSessionViewed = (sessionId: string) => {
  const current = getSnapshot();
  const ran = { ...current.ran };
  delete ran[sessionId];
  commit({ ...current, viewed: { ...current.viewed, [sessionId]: Date.now() }, ran });
};

export function useTrackSessionRuns(busySessionIds: ReadonlySet<string>) {
  const previousRef = useRef<ReadonlySet<string>>(new Set());
  useEffect(() => {
    const touched = [...busySessionIds, ...previousRef.current];
    previousRef.current = busySessionIds;
    if (touched.length === 0) return;
    const current = getSnapshot();
    const now = Date.now();
    commit({ ...current, ran: { ...current.ran, ...Object.fromEntries(touched.map((id) => [id, now])) } });
  }, [busySessionIds]);
}

export function useSessionReadState() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);
  const isUnread = useCallback(
    (sessionId: string, lastActivity: unknown) => {
      const activityTime = toTime(lastActivity);
      return activityTime > (snapshot.viewed[sessionId] ?? snapshot.baseline);
    },
    [snapshot],
  );
  const hasUnseenRun = useCallback((sessionId: string) => Boolean(snapshot.ran?.[sessionId]), [snapshot]);
  return { isUnread, hasUnseenRun };
}

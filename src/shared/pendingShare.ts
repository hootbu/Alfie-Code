type PendingShare = {
  text: string;
  files: File[];
};

const PENDING_SHARE_EVENT = 'pending-share';

let pendingShare: PendingShare | null = null;

export const setPendingShare = (share: PendingShare) => {
  pendingShare = share;
  window.dispatchEvent(new Event(PENDING_SHARE_EVENT));
};

export const takePendingShare = (): PendingShare | null => {
  const share = pendingShare;
  pendingShare = null;
  return share;
};

export const subscribePendingShare = (listener: () => void) => {
  window.addEventListener(PENDING_SHARE_EVENT, listener);
  return () => window.removeEventListener(PENDING_SHARE_EVENT, listener);
};

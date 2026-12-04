import { sessionsDb, userDb } from '@/modules/database/index.js';
import { notifyRunStopped } from '@/modules/notifications/index.js';
import { listBusyClaudeCliSessions } from '@/modules/providers/services/claude-cli-liveness.service.js';
import type { LLMProvider } from '@/shared/types.js';

const POLL_INTERVAL_MS = 4000;
const APP_RUN_ENTRYPOINT = 'claudecodeui';

let pollTimer: NodeJS.Timeout | null = null;
let busySessionIds = new Set<string>();

async function pollClaudeCliTurns(): Promise<void> {
  const current = new Set((await listBusyClaudeCliSessions())
    .filter((session) => session.entrypoint !== APP_RUN_ENTRYPOINT)
    .map((session) => session.providerSessionId));
  const finished = [...busySessionIds].filter((sessionId) => !current.has(sessionId));
  busySessionIds = current;
  if (finished.length === 0) {
    return;
  }

  const userId = userDb.getFirstUser()?.id;
  if (!userId) {
    return;
  }

  for (const providerSessionId of finished) {
    const session = sessionsDb.getSessionByProviderSessionId(providerSessionId);
    const event = {
      userId,
      provider: (session?.provider as LLMProvider | undefined) ?? 'claude',
      sessionId: session?.session_id ?? providerSessionId,
      sessionName: session?.custom_name ?? null,
    };
    notifyRunStopped(event as Parameters<typeof notifyRunStopped>[0]);
  }
}

export function startClaudeCliTurnNotifier(): void {
  if (pollTimer) {
    return;
  }
  pollTimer = setInterval(() => {
    void pollClaudeCliTurns().catch((error) => {
      console.warn('[WARN] Claude CLI turn notifier failed:', error instanceof Error ? error.message : String(error));
    });
  }, POLL_INTERVAL_MS);
  pollTimer.unref();
}

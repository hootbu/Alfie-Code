import { useEffect, useRef } from 'react';
import type { NavigateFunction } from 'react-router-dom';

import { useProjectCommandState, useProjectEffectsState } from '@/modules/project-workspace/context/ProjectsStateContext';
import { setPendingShare } from '@/shared/pendingShare';

type SharedFile = { name: string; type: string; data: string };

type ShareEvent = { text?: string; files?: SharedFile[] };

type AlfieSharePlugin = {
  addListener: (event: 'share', callback: (data: ShareEvent) => void) => Promise<{ remove: () => void }>;
};

type CapacitorWindow = Window & {
  Capacitor?: { Plugins?: { Alfie?: AlfieSharePlugin } };
};

const toFile = async ({ name, type, data }: SharedFile) => {
  const blob = await (await fetch(`data:${type};base64,${data}`)).blob();
  return new File([blob], name, { type });
};

export function useShareTarget(navigate: NavigateFunction) {
  const { selectedProject, handleNewSession } = useProjectCommandState();
  const { setSidebarOpen } = useProjectEffectsState();
  const latestRef = useRef({ selectedProject, handleNewSession, setSidebarOpen, navigate });
  latestRef.current = { selectedProject, handleNewSession, setSidebarOpen, navigate };

  useEffect(() => {
    const alfie = (window as CapacitorWindow).Capacitor?.Plugins?.Alfie;
    if (!alfie) return undefined;

    const listener = alfie.addListener('share', async (data) => {
      const files = await Promise.all((data.files ?? []).map(toFile));
      const latest = latestRef.current;
      if (latest.selectedProject) {
        latest.handleNewSession(latest.selectedProject);
      } else {
        latest.navigate('/');
        latest.setSidebarOpen(true);
      }
      setPendingShare({ text: data.text ?? '', files });
    });

    return () => {
      void Promise.resolve(listener).then((handle) => handle.remove());
    };
  }, []);
}

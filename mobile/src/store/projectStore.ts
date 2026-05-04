import { create } from 'zustand';
import type { CaptionSegment, Project } from '@/types';

type ProjectState = {
  current: Project | null;
  setProject: (p: Project | null) => void;
  setSegments: (segments: CaptionSegment[]) => void;
  updateSegment: (id: string, patch: Partial<CaptionSegment>) => void;
  setRemoteUrl: (url: string) => void;
};

export const useProjectStore = create<ProjectState>((set, get) => ({
  current: null,
  setProject: (current) => set({ current }),
  setSegments: (segments) => {
    const cur = get().current;
    if (!cur) return;
    set({ current: { ...cur, segments, updatedAt: Date.now() } });
  },
  updateSegment: (id, patch) => {
    const cur = get().current;
    if (!cur) return;
    const segments = cur.segments.map((s) =>
      s.id === id ? { ...s, ...patch } : s
    );
    set({ current: { ...cur, segments, updatedAt: Date.now() } });
  },
  setRemoteUrl: (url) => {
    const cur = get().current;
    if (!cur) return;
    set({ current: { ...cur, remoteVideoUrl: url, updatedAt: Date.now() } });
  },
}));

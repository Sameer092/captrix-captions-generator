import { create } from 'zustand';
import type { CaptionSegment, CutRange, Project } from '@/types';

type ProjectState = {
  current: Project | null;
  setProject: (p: Project | null) => void;
  setSegments: (segments: CaptionSegment[]) => void;
  updateSegment: (id: string, patch: Partial<CaptionSegment>) => void;
  setRemoteUrl: (url: string) => void;
  setTrim: (startMs: number, endMs: number) => void;
  setSegmentPosition: (
    id: string,
    pos: 'top' | 'middle' | 'bottom' | null
  ) => void;
  addCut: (startMs: number, endMs: number) => void;
  updateCut: (id: string, patch: Partial<CutRange>) => void;
  removeCut: (id: string) => void;
  clearCuts: () => void;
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
  setSegmentPosition: (id: string, pos: 'top' | 'middle' | 'bottom' | null) => {
    const cur = get().current;
    if (!cur) return;
    const segments = cur.segments.map((s) =>
      s.id === id
        ? {
            ...s,
            position: pos ?? undefined,
            // Setting a preset clears any drag-set custom position for this segment.
            customPosition: undefined,
          }
        : s
    );
    // Mirror onto the matching word slot so rolling events pick it up.
    const words = (cur.words ?? []).map((w) => {
      // segments group the words; we re-find by time overlap.
      const seg = cur.segments.find((s2) => s2.id === id);
      if (!seg) return w;
      if (w.startMs >= seg.startMs && w.endMs <= seg.endMs) {
        return {
          ...w,
          position: pos ?? undefined,
          customPosition: undefined,
        } as any;
      }
      return w;
    });
    set({ current: { ...cur, segments, words, updatedAt: Date.now() } });
  },
  setTrim: (startMs, endMs) => {
    const cur = get().current;
    if (!cur) return;
    set({
      current: {
        ...cur,
        trimStartMs: Math.max(0, Math.floor(startMs)),
        trimEndMs: Math.max(0, Math.floor(endMs)),
        updatedAt: Date.now(),
      },
    });
  },
  addCut: (startMs, endMs) => {
    const cur = get().current;
    if (!cur) return;
    const id = `cut_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const cuts = [
      ...(cur.cuts ?? []),
      {
        id,
        startMs: Math.max(0, Math.floor(startMs)),
        endMs: Math.max(0, Math.floor(endMs)),
      },
    ];
    set({ current: { ...cur, cuts, updatedAt: Date.now() } });
  },
  updateCut: (id, patch) => {
    const cur = get().current;
    if (!cur || !cur.cuts) return;
    const cuts = cur.cuts.map((c) => (c.id === id ? { ...c, ...patch } : c));
    set({ current: { ...cur, cuts, updatedAt: Date.now() } });
  },
  removeCut: (id) => {
    const cur = get().current;
    if (!cur || !cur.cuts) return;
    set({
      current: {
        ...cur,
        cuts: cur.cuts.filter((c) => c.id !== id),
        updatedAt: Date.now(),
      },
    });
  },
  clearCuts: () => {
    const cur = get().current;
    if (!cur) return;
    set({ current: { ...cur, cuts: [], updatedAt: Date.now() } });
  },
}));

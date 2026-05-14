import { create } from 'zustand';
import type { CaptionStyle } from '@/types';
import { DEFAULT_STYLE, PRESETS } from '@/config/captionPresets';

type StyleState = {
  style: CaptionStyle;
  autoEmoji: boolean;
  setStyle: (s: CaptionStyle) => void;
  patchStyle: (p: Partial<CaptionStyle>) => void;
  applyPreset: (key: keyof typeof PRESETS) => void;
  setAutoEmoji: (b: boolean) => void;
  reset: () => void;
};

/**
 * Caption style is a USER-LEVEL preference (kept across projects). Stored
 * in-memory for now; if you ever need persistence, swap zustand's create
 * for `persist(...)` from `zustand/middleware` with AsyncStorage.
 */
export const useStyleStore = create<StyleState>((set, get) => ({
  style: { ...DEFAULT_STYLE },
  autoEmoji: false,
  setAutoEmoji: (autoEmoji) => set({ autoEmoji }),
  setStyle: (style) => set({ style }),
  patchStyle: (patch) => {
    const cur = get().style;
    const next: CaptionStyle = { ...cur, ...patch };
    // Any visual edit flips to "custom" so the preset row reflects that.
    if (
      patch.highlightColor !== undefined ||
      patch.baseColor !== undefined ||
      patch.outlineColor !== undefined ||
      patch.showBox !== undefined ||
      patch.bold !== undefined ||
      patch.italic !== undefined ||
      patch.animation !== undefined ||
      patch.fontFamily !== undefined ||
      patch.fontSize !== undefined
    ) {
      next.preset = 'custom';
    }
    // Picking Top/Middle/Bottom clears any drag-set custom position.
    if (patch.position !== undefined) {
      next.customPosition = undefined;
    }
    set({ style: next });
  },
  applyPreset: (key) => {
    const preset = PRESETS[key];
    if (!preset) return;
    // Preserve fontSize and position when the user just changes the colour
    // family — those are independent dimensions.
    const cur = get().style;
    set({
      style: {
        ...preset,
        fontSize: cur.fontSize,
        position: cur.position,
      },
    });
  },
  reset: () => set({ style: { ...DEFAULT_STYLE } }),
}));

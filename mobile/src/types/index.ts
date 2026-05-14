export type CaptionSegment = {
  id: string;
  startMs: number;
  endMs: number;
  text: string;
  /** Words covered by this segment (only present on rolling-window events). */
  visibleWords?: string[];
  /** Index of the just-spoken word inside visibleWords (for animation). */
  newestIdx?: number;
  /**
   * Per-segment position override. When set, this caption renders at the
   * given position instead of the global Style.position. xPct/yPct are
   * 0-1 fractions of frame width/height (top-left origin).
   */
  position?: 'top' | 'middle' | 'bottom';
  customPosition?: { xPct: number; yPct: number };
};

export type WordTiming = {
  id?: string;
  text: string;
  startMs: number;
  endMs: number;
};

export type CaptionPreset =
  | 'tiktok-yellow'
  | 'minimal-white'
  | 'bold-box'
  | 'highlight-pink'
  | 'karaoke-green'
  | 'punch-it'
  | 'cinema'
  | 'neon-glow'
  | 'pop-star'
  | 'headline'
  | 'old-school'
  | 'custom';

export type CaptionFontSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type CaptionPosition = 'top' | 'middle' | 'bottom';

/**
 * Per-word entry animation. Each one is implemented as a different set of
 * ASS overrides on the newest word + a matching React Native Animated
 * sequence in the in-app overlay.
 */
export type CaptionAnimation =
  | 'pop'     // scale 0.75 → 1.12 → 1.0
  | 'bounce'  // scale 0.6 → 1.3 → 0.95 → 1.0
  | 'punch'   // scale 1.6 → 1.0
  | 'fade'    // alpha-only
  | 'glow'    // blur fades out + alpha rises
  | 'rotate'  // rotation -18° → 0° + scale
  | 'shake'   // rotation jitter
  | 'wave'    // vertical scale oscillation
  | 'rise';   // start small + scale-y from 0 (fakes slide-up)

export type CaptionFontFamily =
  // Bundled stylish fonts (loaded via expo-font on both platforms)
  | 'Inter'
  | 'Poppins'
  | 'Bebas Neue'
  | 'Permanent Marker'
  | 'Pacifico'
  // System fonts (iOS native; Android substitutes)
  | 'Helvetica'
  | 'Avenir Next'
  | 'Futura'
  | 'Optima'
  | 'Trebuchet MS'
  | 'Tahoma'
  | 'Verdana'
  | 'Arial'
  | 'Arial Black'
  | 'Impact'
  | 'Comic Sans MS'
  | 'Marker Felt'
  | 'Courier New'
  | 'Georgia'
  | 'Times New Roman';

export type CaptionStyle = {
  preset: CaptionPreset;
  fontFamily: CaptionFontFamily;
  fontSize: CaptionFontSize;
  position: CaptionPosition;
  animation: CaptionAnimation;
  highlightColor: string; // hex #RRGGBB
  baseColor: string;
  outlineColor: string;
  showBox: boolean;
  bold: boolean;
  italic: boolean;
  /**
   * If set, this overrides the `position` preset and pins the caption to
   * a specific point in the frame. Values are 0-1 fractions of frame
   * width / height (top-left origin). Backend converts to ASS \pos.
   */
  customPosition?: { xPct: number; yPct: number };
};

/** A range in milliseconds to remove from the video. */
export type CutRange = {
  id: string;
  startMs: number;
  endMs: number;
};

export type Project = {
  id: string;
  ownerUid: string;
  title: string;
  videoUri: string; // local file:// URI
  remoteVideoUrl?: string; // Firebase Storage URL once uploaded
  durationMs: number;
  language?: string;
  segments: CaptionSegment[];
  /** Word-level timings from whisper -ml 1 -sow. Used for accurate rolling. */
  words: WordTiming[];
  /** Trim window applied at export. 0/0 means no trim. */
  trimStartMs?: number;
  trimEndMs?: number;
  /** Cut ranges removed from the middle. Each is a [startMs, endMs] window. */
  cuts?: CutRange[];
  createdAt: number;
  updatedAt: number;
};

export type AppUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

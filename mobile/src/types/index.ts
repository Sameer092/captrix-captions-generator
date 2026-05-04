export type CaptionSegment = {
  id: string;
  startMs: number;
  endMs: number;
  text: string;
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
  createdAt: number;
  updatedAt: number;
};

export type AppUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

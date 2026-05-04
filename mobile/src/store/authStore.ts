import { create } from 'zustand';
import type { AppUser } from '@/types';

type AuthState = {
  user: AppUser | null;
  ready: boolean;
  setUser: (u: AppUser | null) => void;
  setReady: (b: boolean) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  ready: false,
  setUser: (user) => set({ user }),
  setReady: (ready) => set({ ready }),
}));

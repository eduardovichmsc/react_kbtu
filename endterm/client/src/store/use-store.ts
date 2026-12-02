import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types/models";
import { clearUserCache } from "@/services/pwa.service";

interface Store {
  token: string | null;
  user: User | null;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      token: null,
      user: null,

      setSession: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),

      logout: () => {
        clearUserCache();
        set({ token: null, user: null });
      },
    }),
    { name: "framerent" },
  ),
);

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { api } from "@/lib/api";
import { StaffUser } from "@/types/admin";

interface AuthState {
  user: StaffUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: StaffUser | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: {
        id: 'staff-1',
        name: 'U Dahlia',
        email: 'owner@dahlia.mm',
        role: 'owner',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
      isLoading: false,
      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const user = await api.login(email, password);
          set({ user, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      logout: async () => {
        set({ user: null });
      },
      setUser: (user) => set({ user }),
    }),
    {
      name: "dahlia_auth_storage",
    }
  )
);

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, Role } from "../types/inventory";
import { getErrorMessage } from "@/lib/errors";

const DUMMY_USERS: Record<string, { password: string; user: User }> = {
  admin: {
    password: 'admin123',
    user: { id: '1', name: 'Admin User', role: 'Admin', email: 'admin@demo.com' },
  },
  sales: {
    password: 'sales123',
    user: { id: '2', name: 'Sales User', role: 'Sales', email: 'sales@demo.com' },
  },
  viewer: {
    password: 'viewer123',
    user: { id: '3', name: 'Viewer User', role: 'Viewer', email: 'viewer@demo.com' },
  },
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  loginWithCredentials: (username: string, password: string) => Promise<User>;
  logout: () => void;
  switchRole: (role: Role) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user, isAuthenticated: true }),
      loginWithCredentials: async (username, password) => {
        try {
          const normalizedUsername = username.trim().toLowerCase();
          const record = DUMMY_USERS[normalizedUsername];

          if (!record || record.password !== password) {
            throw new Error('Invalid username or password');
          }

          set({ user: record.user, isAuthenticated: true });
          return record.user;
        } catch (error) {
          throw new Error(getErrorMessage(error, 'Login failed'));
        }
      },
      logout: () => set({ user: null, isAuthenticated: false }),
      switchRole: (role) => set((state) => ({ 
        user: state.user ? { ...state.user, role } : null 
      })),
    }),
    {
      name: 'auth-storage',
    }
  )
);

import { create } from 'zustand';
import { User } from '@/types/user';
import { currentUser } from '@/data/users';

interface UserState {
  user: User;
  setUser: (user: User) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: currentUser,
  setUser: (user) => set({ user })
}));

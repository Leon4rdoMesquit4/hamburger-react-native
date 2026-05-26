import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../../lib/storage';
import { newId } from '../../lib/id';
import type { AppNotification, AddNotificationInput } from './types';

type State = {
  inbox: AppNotification[];
  unreadCount: number;
  addNotification: (input: AddNotificationInput) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clear: () => void;
};

export const useNotificationStore = create<State>()(
  persist(
    (set) => ({
      inbox: [],
      unreadCount: 0,
      addNotification: (input) => set((state) => {
        const n: AppNotification = {
          id: newId('notif'),
          read: false,
          createdAt: new Date().toISOString(),
          ...input,
        };
        const inbox = [n, ...state.inbox];
        return { inbox, unreadCount: inbox.filter((x) => !x.read).length };
      }),
      markRead: (id) => set((state) => {
        const inbox = state.inbox.map((n) => n.id === id ? { ...n, read: true } : n);
        return { inbox, unreadCount: inbox.filter((x) => !x.read).length };
      }),
      markAllRead: () => set((state) => ({
        inbox: state.inbox.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      })),
      clear: () => set({ inbox: [], unreadCount: 0 }),
    }),
    {
      name: 'notifications-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);

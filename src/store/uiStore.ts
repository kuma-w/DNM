import { create } from 'zustand';
import type { UIState } from '../types';

export const useUIStore = create<UIState>((set) => ({
  selectedMonth: new Date(),
  setSelectedMonth: (date) => set({ selectedMonth: date }),
}));

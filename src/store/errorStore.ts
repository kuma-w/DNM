import { create } from 'zustand';
import type { AppError, ErrorState } from '../types';

function normalizeError(error: unknown): AppError {
  if (error instanceof Error) {
    return { code: 'UNKNOWN', message: error.message, context: error };
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const e = error as { code?: string; message: string };
    return { code: e.code ?? 'SUPABASE_ERROR', message: e.message, context: error };
  }
  if (typeof error === 'string') {
    return { code: 'UNKNOWN', message: error };
  }
  return { code: 'UNKNOWN', message: '알 수 없는 오류가 발생했습니다.' };
}

export const useErrorStore = create<ErrorState>((set) => ({
  error: null,
  setError: (error: unknown) => set({ error: normalizeError(error) }),
  clearError: () => set({ error: null }),
}));

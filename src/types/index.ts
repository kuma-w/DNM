import type { Session, User } from '@supabase/supabase-js';

// ─── Supabase DB Row 타입 ───────────────────────────────────────────────────

export type DbCategory = {
  id: string;
  user_id: string;
  name: string;
  color: string;
};

export type DbItem = {
  id: string;
  user_id: string;
  name: string;
  category_id: string;
  unit: string;
  created_at: string;
};

export type DbPurchase = {
  id: string;
  user_id: string;
  item_id: string;
  amount: number;
  quantity: number;
  store: string | null;
  purchased_at: string;
  created_at: string;
};

export type DbBudget = {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number;
  month: string; // 'YYYY-MM-01' 형식
};

// ─── UI 전용 타입 (join 결과 포함) ─────────────────────────────────────────

export type ItemWithCategory = DbItem & {
  category: DbCategory;
};

export type PurchaseWithItem = DbPurchase & {
  item: ItemWithCategory;
};

export type CategoryWithStats = DbCategory & {
  budget?: DbBudget;
  totalSpent: number;
  percentage: number;
};

export type DailyPurchases = {
  date: string; // 'YYYY-MM-DD'
  purchases: PurchaseWithItem[];
  totalAmount: number;
};

export type MonthlyStats = {
  totalSpent: number;
  totalBudget: number;
  byCategory: CategoryWithStats[];
  byDate: Record<string, number>; // 'YYYY-MM-DD' -> amount
};

// ─── 쇼핑 리스트 타입 ─────────────────────────────────────────────────────

export type ShoppingItem = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
  categoryId?: string;
};

// ─── Zustand 스토어 타입 ───────────────────────────────────────────────────

export type AppError = {
  code: string;
  message: string;
  context?: unknown;
};

export type AuthState = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  setAuth: (user: User | null, session: Session | null) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
};

export type ErrorState = {
  error: AppError | null;
  setError: (error: unknown) => void;
  clearError: () => void;
};

export type UIState = {
  selectedMonth: Date;
  setSelectedMonth: (date: Date) => void;
};

// ─── WatermelonDB 로컬 동기화 타입 ─────────────────────────────────────────

export type SyncStatus = 'synced' | 'pending' | 'deleted';

// ─── 계산기 타입 ────────────────────────────────────────────────────────────

export type CalculatorKey =
  | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  | '00' | '.'
  | '+' | '-' | '×' | '÷'
  | '=' | 'C' | '+/-' | '%';

export type AddPurchaseForm = {
  amount: string;
  itemId: string;
  itemName: string;
  categoryId: string;
  quantity: string;
  store: string;
  purchasedAt: Date;
};

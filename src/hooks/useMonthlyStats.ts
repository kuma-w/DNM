import { useMemo } from 'react';
import { format } from 'date-fns';
import { usePurchasesByMonth } from './usePurchases';
import { useCategories } from './useCategories';
import { useBudgetsByMonth } from './useBudgets';
import type { MonthlyStats, CategoryWithStats } from '../types';

export function useMonthlyStats(month: Date): {
  data: MonthlyStats | undefined;
  isLoading: boolean;
} {
  const { data: purchases, isLoading: loadingPurchases } =
    usePurchasesByMonth(month);
  const { data: categories, isLoading: loadingCategories } = useCategories();
  const { data: budgets, isLoading: loadingBudgets } = useBudgetsByMonth(month);

  const isLoading =
    loadingPurchases || loadingCategories || loadingBudgets;

  const data = useMemo<MonthlyStats | undefined>(() => {
    if (!purchases || !categories || !budgets) return undefined;

    const totalBudget =
      budgets.find((b) => b.category_id === null)?.amount ?? 0;

    const totalSpent = purchases.reduce((sum, p) => sum + p.amount, 0);

    // 카테고리별 합산
    const spentByCategory: Record<string, number> = {};
    for (const purchase of purchases) {
      const categoryId = purchase.item.category_id;
      spentByCategory[categoryId] =
        (spentByCategory[categoryId] ?? 0) + purchase.amount;
    }

    const byCategory: CategoryWithStats[] = categories.map((cat) => {
      const spent = spentByCategory[cat.id] ?? 0;
      const budget = budgets.find((b) => b.category_id === cat.id);
      const base = budget?.amount ?? totalBudget;
      return {
        ...cat,
        budget,
        totalSpent: spent,
        percentage: base > 0 ? Math.min((spent / base) * 100, 100) : 0,
      };
    });

    // 날짜별 합산
    const byDate: Record<string, number> = {};
    for (const purchase of purchases) {
      const dateKey = format(new Date(purchase.purchased_at), 'yyyy-MM-dd');
      byDate[dateKey] = (byDate[dateKey] ?? 0) + purchase.amount;
    }

    return { totalSpent, totalBudget, byCategory, byDate };
  }, [purchases, categories, budgets]);

  return { data, isLoading };
}

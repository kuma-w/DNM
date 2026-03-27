export const QueryKeys = {
  categories: ['categories'] as const,
  items: ['items'] as const,
  itemsByCategory: (categoryId: string) => ['items', categoryId] as const,
  purchases: ['purchases'] as const,
  purchasesByMonth: (year: number, month: number) =>
    ['purchases', year, month] as const,
  budgets: ['budgets'] as const,
  budgetsByMonth: (month: string) => ['budgets', month] as const,
} as const;

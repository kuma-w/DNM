import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { supabase } from '../lib/supabase';
import { QueryKeys } from '../constants/queryKeys';
import { useErrorStore } from '../store/errorStore';
import type { DbBudget } from '../types';

export function useBudgetsByMonth(month: Date) {
  const monthStr = format(month, 'yyyy-MM-01');

  return useQuery({
    queryKey: QueryKeys.budgetsByMonth(monthStr),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('month', monthStr);
      if (error) throw error;
      return data as DbBudget[];
    },
  });
}

export function useUpsertBudget() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async (
      payload: Pick<DbBudget, 'category_id' | 'amount' | 'month'>
    ) => {
      const { data, error } = await supabase
        .from('budgets')
        .upsert(payload, { onConflict: 'user_id,category_id,month' })
        .select()
        .single();
      if (error) throw error;
      return data as DbBudget;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: QueryKeys.budgetsByMonth(data.month) });
    },
    onError: setError,
  });
}

export function useDeleteBudget() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('budgets').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.budgets });
    },
    onError: setError,
  });
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { supabase } from '../lib/supabase';
import { QueryKeys } from '../constants/queryKeys';
import { useErrorStore } from '../store/errorStore';
import type { DbPurchase, PurchaseWithItem } from '../types';

export function usePurchasesByMonth(month: Date) {
  const startOf = format(startOfMonth(month), 'yyyy-MM-dd');
  const endOf = format(endOfMonth(month), 'yyyy-MM-dd');
  const year = month.getFullYear();
  const m = month.getMonth() + 1;

  return useQuery({
    queryKey: QueryKeys.purchasesByMonth(year, m),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchases')
        .select('*, item:items(*, category:categories(*))')
        .gte('purchased_at', startOf)
        .lte('purchased_at', endOf)
        .order('purchased_at', { ascending: false });
      if (error) throw error;
      return data as PurchaseWithItem[];
    },
  });
}

export function useCreatePurchase() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async (
      payload: Pick<
        DbPurchase,
        'item_id' | 'amount' | 'quantity' | 'store' | 'purchased_at'
      >
    ) => {
      const { data, error } = await supabase
        .from('purchases')
        .insert(payload)
        .select('*, item:items(*, category:categories(*))')
        .single();
      if (error) throw error;
      return data as PurchaseWithItem;
    },
    onSuccess: (data) => {
      const month = new Date(data.purchased_at);
      qc.invalidateQueries({
        queryKey: QueryKeys.purchasesByMonth(
          month.getFullYear(),
          month.getMonth() + 1
        ),
      });
    },
    onError: setError,
  });
}

export function useUpdatePurchase() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: Partial<
      Pick<DbPurchase, 'amount' | 'quantity' | 'store' | 'purchased_at'>
    > & { id: string }) => {
      const { data, error } = await supabase
        .from('purchases')
        .update(payload)
        .eq('id', id)
        .select('*, item:items(*, category:categories(*))')
        .single();
      if (error) throw error;
      return data as PurchaseWithItem;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.purchases });
    },
    onError: setError,
  });
}

export function useDeletePurchase() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('purchases').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.purchases });
    },
    onError: setError,
  });
}

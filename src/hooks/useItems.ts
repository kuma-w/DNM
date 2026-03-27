import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { QueryKeys } from '../constants/queryKeys';
import { useErrorStore } from '../store/errorStore';
import type { DbItem, ItemWithCategory } from '../types';

export function useItems() {
  return useQuery({
    queryKey: QueryKeys.items,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('items')
        .select('*, category:categories(*)')
        .order('name');
      if (error) throw error;
      return data as ItemWithCategory[];
    },
  });
}

export function useItemsByCategory(categoryId: string) {
  return useQuery({
    queryKey: QueryKeys.itemsByCategory(categoryId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('items')
        .select('*, category:categories(*)')
        .eq('category_id', categoryId)
        .order('name');
      if (error) throw error;
      return data as ItemWithCategory[];
    },
    enabled: !!categoryId,
  });
}

export function useCreateItem() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async (
      payload: Pick<DbItem, 'name' | 'category_id' | 'unit'>
    ) => {
      const { data, error } = await supabase
        .from('items')
        .insert(payload)
        .select('*, category:categories(*)')
        .single();
      if (error) throw error;
      return data as ItemWithCategory;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QueryKeys.items });
    },
    onError: setError,
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('items').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QueryKeys.items }),
    onError: setError,
  });
}

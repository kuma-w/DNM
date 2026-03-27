import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { QueryKeys } from '../constants/queryKeys';
import { useErrorStore } from '../store/errorStore';
import type { DbCategory } from '../types';

export function useCategories() {
  return useQuery({
    queryKey: QueryKeys.categories,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      if (error) throw error;
      return data as DbCategory[];
    },
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async (payload: Pick<DbCategory, 'name' | 'color'>) => {
      const { data, error } = await supabase
        .from('categories')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data as DbCategory;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QueryKeys.categories }),
    onError: setError,
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: Partial<Pick<DbCategory, 'name' | 'color'>> & { id: string }) => {
      const { data, error } = await supabase
        .from('categories')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as DbCategory;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QueryKeys.categories }),
    onError: setError,
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  const { setError } = useErrorStore();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: QueryKeys.categories }),
    onError: setError,
  });
}

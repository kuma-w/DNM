import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { CalculatorPad } from '../components/calculator/CalculatorPad';
import { CategoryBadge } from '../components/purchase/CategoryBadge';
import { useItems } from '../hooks/useItems';
import { useCategories } from '../hooks/useCategories';
import { useCreatePurchase } from '../hooks/usePurchases';
import { Colors } from '../constants/colors';
import { Spacing, FontSize, FontWeight, BorderRadius } from '../constants/spacing';
import type { CalculatorKey, AddPurchaseForm } from '../types';

// eval 없이 사칙연산 파싱
function calculate(expr: string): number {
  const normalized = expr.replace(/×/g, '*').replace(/÷/g, '/');
  const tokens = normalized.match(/(\d+\.?\d*)|[+\-*/]/g);
  if (!tokens) return 0;

  const nums: number[] = [];
  const ops: string[] = [];

  const applyOp = () => {
    const b = nums.pop() ?? 0;
    const a = nums.pop() ?? 0;
    const op = ops.pop();
    if (op === '+') nums.push(a + b);
    else if (op === '-') nums.push(a - b);
    else if (op === '*') nums.push(a * b);
    else if (op === '/') nums.push(b !== 0 ? a / b : 0);
  };

  const precedence = (op: string) => (op === '*' || op === '/' ? 2 : 1);

  for (const token of tokens) {
    if (!isNaN(Number(token))) {
      nums.push(Number(token));
    } else {
      while (
        ops.length > 0 &&
        precedence(ops[ops.length - 1]) >= precedence(token)
      ) {
        applyOp();
      }
      ops.push(token);
    }
  }
  while (ops.length > 0) applyOp();
  return nums[0] ?? 0;
}

const krw = new Intl.NumberFormat('ko-KR');

export default function AddPurchaseScreen() {
  const router = useRouter();
  const { data: items } = useItems();
  const { data: categories } = useCategories();
  const createPurchase = useCreatePurchase();

  const [expression, setExpression] = useState('');
  const [form, setForm] = useState<AddPurchaseForm>({
    amount: '',
    itemId: '',
    itemName: '',
    categoryId: '',
    quantity: '1',
    store: '',
    purchasedAt: new Date(),
  });
  const [step, setStep] = useState<'amount' | 'item'>('amount');

  const handleKey = useCallback(
    (key: CalculatorKey) => {
      setExpression((prev) => {
        if (key === 'C') return '';
        if (key === '=') {
          const result = calculate(prev || '0');
          setForm((f) => ({ ...f, amount: String(result) }));
          return String(result);
        }
        if (key === '+/-') {
          if (prev.startsWith('-')) return prev.slice(1);
          return '-' + prev;
        }
        if (key === '%') {
          const val = calculate(prev || '0');
          return String(val / 100);
        }
        if (key === '00') return prev === '' ? '' : prev + '00';
        return prev + key;
      });
    },
    []
  );

  const handleSave = async () => {
    const amount = calculate(expression || '0');
    if (amount <= 0) {
      Alert.alert('오류', '금액을 입력해주세요');
      return;
    }
    if (!form.itemId) {
      Alert.alert('오류', '품목을 선택해주세요');
      return;
    }

    try {
      await createPurchase.mutateAsync({
        item_id: form.itemId,
        amount,
        quantity: Number(form.quantity) || 1,
        store: form.store || null,
        purchased_at: format(form.purchasedAt, 'yyyy-MM-dd'),
      });
      router.back();
    } catch {
      // errorStore에서 처리됨
    }
  };

  const selectedItem = items?.find((i) => i.id === form.itemId);

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelBtn}>취소</Text>
        </TouchableOpacity>
        <Text style={styles.title}>지출 입력</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={createPurchase.isPending}
        >
          <Text
            style={[
              styles.saveBtn,
              createPurchase.isPending && styles.saveBtnDisabled,
            ]}
          >
            저장
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
        {/* 날짜 / 품목 / 매장 */}
        <View style={styles.meta}>
          <Text style={styles.dateLabel}>
            {format(form.purchasedAt, 'M월 d일 (E)', { locale: ko })}
          </Text>
          <TextInput
            style={styles.storeInput}
            placeholder="매장명 (선택)"
            placeholderTextColor={Colors.textDisabled}
            value={form.store}
            onChangeText={(v) => setForm((f) => ({ ...f, store: v }))}
          />
        </View>

        {/* 품목 선택 */}
        <View style={styles.itemSection}>
          <Text style={styles.sectionLabel}>품목</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.itemChips}>
              {items?.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.itemChip,
                    form.itemId === item.id && styles.itemChipSelected,
                  ]}
                  onPress={() =>
                    setForm((f) => ({
                      ...f,
                      itemId: item.id,
                      itemName: item.name,
                      categoryId: item.category_id,
                    }))
                  }
                >
                  <Text
                    style={[
                      styles.itemChipLabel,
                      form.itemId === item.id && styles.itemChipLabelSelected,
                    ]}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          {selectedItem && (
            <View style={styles.selectedItemInfo}>
              <CategoryBadge
                name={selectedItem.category.name}
                color={selectedItem.category.color}
              />
              <Text style={styles.unitLabel}>단위: {selectedItem.unit}</Text>
            </View>
          )}
        </View>

        {/* 계산기 패드 */}
        <View style={styles.calculator}>
          {expression && (
            <Text style={styles.resultPreview}>
              = ₩{krw.format(calculate(expression))}
            </Text>
          )}
          <CalculatorPad expression={expression} onKey={handleKey} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancelBtn: { fontSize: FontSize.md, color: Colors.textSecondary },
  title: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  saveBtn: { fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.semibold },
  saveBtnDisabled: { opacity: 0.5 },
  body: { flex: 1 },
  meta: {
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dateLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  storeInput: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    paddingVertical: 4,
  },
  itemSection: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
  },
  itemChips: { flexDirection: 'row', gap: Spacing.xs },
  itemChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  itemChipSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  itemChipLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  itemChipLabelSelected: { color: Colors.primary, fontWeight: FontWeight.medium },
  selectedItemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  unitLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  calculator: {
    padding: Spacing.md,
    marginTop: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  resultPreview: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'right',
    marginBottom: Spacing.xs,
  },
});

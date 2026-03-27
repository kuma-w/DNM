import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/spacing';
import { CategoryBadge } from './CategoryBadge';
import type { PurchaseWithItem } from '../../types';

const krw = new Intl.NumberFormat('ko-KR');

type Props = {
  purchase: PurchaseWithItem;
  onPress?: () => void;
};

export function PurchaseListItem({ purchase, onPress }: Props) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.left}>
        <Text style={styles.name}>{purchase.item.name}</Text>
        <View style={styles.meta}>
          <CategoryBadge
            name={purchase.item.category.name}
            color={purchase.item.category.color}
          />
          {purchase.store ? (
            <Text style={styles.store}>{purchase.store}</Text>
          ) : null}
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>₩{krw.format(purchase.amount)}</Text>
        {purchase.quantity !== 1 && (
          <Text style={styles.quantity}>
            {purchase.quantity}
            {purchase.item.unit}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  left: { flex: 1, gap: 4 },
  right: { alignItems: 'flex-end', gap: 2 },
  name: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  store: { fontSize: FontSize.xs, color: Colors.textSecondary },
  amount: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  quantity: { fontSize: FontSize.xs, color: Colors.textSecondary },
});

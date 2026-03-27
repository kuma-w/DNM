import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, FontSize, BorderRadius } from '../../constants/spacing';
import type { ShoppingItem } from '../../types';

type Props = {
  item: ShoppingItem;
  onToggle: () => void;
  onDelete: () => void;
};

export function ShoppingListItem({ item, onToggle, onDelete }: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.checkbox} onPress={onToggle}>
        <View style={[styles.checkBox, item.checked && styles.checkBoxChecked]}>
          {item.checked && <Text style={styles.checkMark}>✓</Text>}
        </View>
      </TouchableOpacity>
      <View style={styles.content}>
        <Text style={[styles.name, item.checked && styles.nameChecked]}>
          {item.name}
        </Text>
        <Text style={styles.quantity}>
          {item.quantity}
          {item.unit}
        </Text>
      </View>
      <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
        <Text style={styles.deleteLabel}>×</Text>
      </TouchableOpacity>
    </View>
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
  checkbox: { padding: 4 },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    borderColor: Colors.gray300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxChecked: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  checkMark: { color: Colors.white, fontSize: 13, fontWeight: '700' },
  content: { flex: 1 },
  name: { fontSize: FontSize.md, color: Colors.textPrimary },
  nameChecked: {
    textDecorationLine: 'line-through',
    color: Colors.textDisabled,
  },
  quantity: { fontSize: FontSize.xs, color: Colors.textSecondary },
  deleteBtn: { padding: Spacing.xs },
  deleteLabel: { fontSize: FontSize.xl, color: Colors.textDisabled },
});

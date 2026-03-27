import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useDatabase } from '@nozbe/watermelondb/hooks';
import { withObservables } from '@nozbe/watermelondb/react';
import { Q } from '@nozbe/watermelondb';
import ShoppingItemModel from '../db/models/ShoppingItem';
import { ShoppingListItem } from '../components/shopping/ShoppingListItem';
import { Colors } from '../constants/colors';
import { Spacing, FontSize, FontWeight, BorderRadius } from '../constants/spacing';
import type { ShoppingItem } from '../types';

// WatermelonDB 관찰 HOC
function ShoppingListContent({
  shoppingItems,
}: {
  shoppingItems: ShoppingItemModel[];
}) {
  const database = useDatabase();
  const router = useRouter();
  const [newName, setNewName] = useState('');
  const [newQuantity, setNewQuantity] = useState('1');
  const [newUnit, setNewUnit] = useState('개');

  const handleAdd = async () => {
    if (!newName.trim()) return;
    try {
      await database.write(async () => {
        await database.get<ShoppingItemModel>('shopping_items').create((item) => {
          item.name = newName.trim();
          item.quantity = Number(newQuantity) || 1;
          item.unit = newUnit || '개';
          item.checked = false;
          item.categoryId = '';
        });
      });
      setNewName('');
      setNewQuantity('1');
    } catch (e) {
      Alert.alert('오류', '항목 추가에 실패했습니다');
    }
  };

  const handleToggle = async (item: ShoppingItemModel) => {
    await database.write(async () => {
      await item.update((i) => {
        i.checked = !i.checked;
      });
    });
  };

  const handleDelete = async (item: ShoppingItemModel) => {
    await database.write(async () => {
      await item.destroyPermanently();
    });
  };

  const handleClearChecked = async () => {
    const checked = shoppingItems.filter((i) => i.checked);
    if (checked.length === 0) return;
    Alert.alert('완료 항목 삭제', `${checked.length}개를 삭제할까요?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await database.write(async () => {
            await Promise.all(checked.map((i) => i.destroyPermanently()));
          });
        },
      },
    ]);
  };

  const toShoppingItem = (m: ShoppingItemModel): ShoppingItem => ({
    id: m.id,
    name: m.name,
    quantity: m.quantity,
    unit: m.unit,
    checked: m.checked,
    categoryId: m.categoryId,
  });

  const unchecked = shoppingItems.filter((i) => !i.checked);
  const checked = shoppingItems.filter((i) => i.checked);

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.closeBtn}>닫기</Text>
        </TouchableOpacity>
        <Text style={styles.title}>쇼핑 리스트</Text>
        <TouchableOpacity onPress={handleClearChecked}>
          <Text style={styles.clearBtn}>완료 삭제</Text>
        </TouchableOpacity>
      </View>

      {/* 입력 */}
      <View style={styles.addRow}>
        <TextInput
          style={styles.nameInput}
          placeholder="품목 입력"
          placeholderTextColor={Colors.textDisabled}
          value={newName}
          onChangeText={setNewName}
          returnKeyType="done"
          onSubmitEditing={handleAdd}
        />
        <TextInput
          style={styles.qtyInput}
          placeholder="1"
          placeholderTextColor={Colors.textDisabled}
          value={newQuantity}
          onChangeText={setNewQuantity}
          keyboardType="numeric"
          returnKeyType="done"
        />
        <TextInput
          style={styles.unitInput}
          placeholder="개"
          placeholderTextColor={Colors.textDisabled}
          value={newUnit}
          onChangeText={setNewUnit}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
          <Text style={styles.addBtnLabel}>추가</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={[...unchecked, ...checked]}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ShoppingListItem
            item={toShoppingItem(item)}
            onToggle={() => handleToggle(item)}
            onDelete={() => handleDelete(item)}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 6 }} />}
        ListEmptyComponent={
          <Text style={styles.empty}>쇼핑 리스트가 비어있습니다</Text>
        }
      />
    </View>
  );
}

// WatermelonDB observable 연결
const enhance = withObservables([], ({ database }: { database: any }) => ({
  shoppingItems: database
    .get<ShoppingItemModel>('shopping_items')
    .query(Q.sortBy('created_at', Q.asc)),
}));

const EnhancedShoppingListContent = enhance(ShoppingListContent);

export default function ShoppingListScreen() {
  const database = useDatabase();
  return <EnhancedShoppingListContent database={database} />;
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
  closeBtn: { fontSize: FontSize.md, color: Colors.textSecondary },
  title: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  clearBtn: { fontSize: FontSize.sm, color: Colors.danger },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    gap: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  nameInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    backgroundColor: Colors.gray50,
  },
  qtyInput: {
    width: 44,
    height: 40,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xs,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    backgroundColor: Colors.gray50,
    textAlign: 'center',
  },
  unitInput: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.xs,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    backgroundColor: Colors.gray50,
    textAlign: 'center',
  },
  addBtn: {
    height: 40,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnLabel: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  list: { padding: Spacing.md, paddingBottom: 40 },
  empty: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    paddingTop: Spacing.xl,
  },
});

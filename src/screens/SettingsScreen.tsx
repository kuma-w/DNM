import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { useCategories, useCreateCategory } from '../hooks/useCategories';
import { Card } from '../components/ui/Card';
import { CategoryBadge } from '../components/purchase/CategoryBadge';
import { Colors } from '../constants/colors';
import { Spacing, FontSize, FontWeight, BorderRadius } from '../constants/spacing';

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const { data: categories } = useCategories();
  const createCategory = useCreateCategory();

  const handleSignOut = () => {
    Alert.alert('로그아웃', '로그아웃 하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃',
        style: 'destructive',
        onPress: () => signOut.mutate(),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 계정 정보 */}
      <Text style={styles.sectionTitle}>계정</Text>
      <Card style={styles.card}>
        <Text style={styles.email}>{user?.email}</Text>
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutLabel}>로그아웃</Text>
        </TouchableOpacity>
      </Card>

      {/* 카테고리 관리 */}
      <Text style={styles.sectionTitle}>카테고리</Text>
      <Card style={styles.card}>
        {categories?.map((cat) => (
          <View key={cat.id} style={styles.categoryRow}>
            <CategoryBadge name={cat.name} color={cat.color} />
          </View>
        ))}
        <TouchableOpacity
          style={styles.addCategoryBtn}
          onPress={() => {
            // TODO: 카테고리 추가 모달
          }}
        >
          <Text style={styles.addCategoryLabel}>+ 카테고리 추가</Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, gap: Spacing.sm },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  card: { gap: Spacing.sm },
  email: { fontSize: FontSize.md, color: Colors.textPrimary },
  signOutBtn: {
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: Spacing.xs,
  },
  signOutLabel: {
    fontSize: FontSize.md,
    color: Colors.danger,
    fontWeight: FontWeight.medium,
  },
  categoryRow: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  addCategoryBtn: { paddingVertical: Spacing.sm },
  addCategoryLabel: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
});

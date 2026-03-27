import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { format, addMonths, subMonths } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useUIStore } from '../store/uiStore';
import { useMonthlyStats } from '../hooks/useMonthlyStats';
import { Card } from '../components/ui/Card';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Colors } from '../constants/colors';
import { Spacing, FontSize, FontWeight, BorderRadius } from '../constants/spacing';

const krw = new Intl.NumberFormat('ko-KR');

export default function StatsScreen() {
  const { selectedMonth, setSelectedMonth } = useUIStore();
  const { data: stats, isLoading } = useMonthlyStats(selectedMonth);

  if (isLoading) return <LoadingSpinner />;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* 월 선택 */}
      <View style={styles.monthHeader}>
        <TouchableOpacity
          onPress={() => setSelectedMonth(subMonths(selectedMonth, 1))}
          style={styles.arrowBtn}
        >
          <Text style={styles.arrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthLabel}>
          {format(selectedMonth, 'yyyy년 M월', { locale: ko })}
        </Text>
        <TouchableOpacity
          onPress={() => setSelectedMonth(addMonths(selectedMonth, 1))}
          style={styles.arrowBtn}
        >
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* 총 지출 요약 */}
      <Card style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>총 지출</Text>
        <Text style={styles.summaryAmount}>
          ₩{krw.format(stats?.totalSpent ?? 0)}
        </Text>
        {(stats?.totalBudget ?? 0) > 0 && (
          <Text style={styles.budgetText}>
            예산 대비{' '}
            {(
              ((stats?.totalSpent ?? 0) / (stats?.totalBudget ?? 1)) *
              100
            ).toFixed(1)}
            %
          </Text>
        )}
      </Card>

      {/* 카테고리별 통계 */}
      <Text style={styles.sectionTitle}>카테고리별 지출</Text>
      {(stats?.byCategory ?? [])
        .filter((c) => c.totalSpent > 0)
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .map((cat) => (
          <Card key={cat.id} style={styles.categoryCard}>
            <View style={styles.categoryHeader}>
              <View style={styles.categoryNameRow}>
                <View
                  style={[styles.colorDot, { backgroundColor: cat.color }]}
                />
                <Text style={styles.categoryName}>{cat.name}</Text>
              </View>
              <Text style={styles.categoryAmount}>
                ₩{krw.format(cat.totalSpent)}
              </Text>
            </View>
            {cat.budget && (
              <>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${cat.percentage}%` as `${number}%`,
                        backgroundColor:
                          cat.percentage >= 100 ? Colors.danger : cat.color,
                      },
                    ]}
                  />
                </View>
                <View style={styles.budgetMeta}>
                  <Text style={styles.budgetMetaText}>
                    예산 ₩{krw.format(cat.budget.amount)}
                  </Text>
                  <Text
                    style={[
                      styles.budgetMetaText,
                      cat.percentage >= 100 && { color: Colors.danger },
                    ]}
                  >
                    {cat.percentage.toFixed(1)}%
                  </Text>
                </View>
              </>
            )}
          </Card>
        ))}

      {(stats?.byCategory ?? []).every((c) => c.totalSpent === 0) && (
        <Text style={styles.empty}>이번 달 지출 내역이 없습니다</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: Spacing.xl },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  arrowBtn: { padding: Spacing.sm },
  arrow: { fontSize: 24, color: Colors.textPrimary },
  monthLabel: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  summaryCard: { margin: Spacing.md },
  summaryLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  summaryAmount: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  budgetText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  categoryCard: { marginHorizontal: Spacing.md, marginBottom: Spacing.sm },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  categoryNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorDot: { width: 10, height: 10, borderRadius: BorderRadius.full },
  categoryName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  categoryAmount: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  budgetMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  budgetMetaText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  empty: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    padding: Spacing.xl,
  },
});

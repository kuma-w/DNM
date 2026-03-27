import React from 'react';
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { format, addMonths, subMonths } from 'date-fns';
import { ko } from 'date-fns/locale';
import { useUIStore } from '../store/uiStore';
import { usePurchasesByMonth } from '../hooks/usePurchases';
import { useMonthlyStats } from '../hooks/useMonthlyStats';
import { PurchaseListItem } from '../components/purchase/PurchaseListItem';
import { Card } from '../components/ui/Card';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Colors } from '../constants/colors';
import { Spacing, FontSize, FontWeight, BorderRadius } from '../constants/spacing';
import type { DailyPurchases, PurchaseWithItem } from '../types';

const krw = new Intl.NumberFormat('ko-KR');

function groupByDate(purchases: PurchaseWithItem[]): DailyPurchases[] {
  const map: Record<string, PurchaseWithItem[]> = {};
  for (const p of purchases) {
    const key = format(new Date(p.purchased_at), 'yyyy-MM-dd');
    if (!map[key]) map[key] = [];
    map[key].push(p);
  }
  return Object.entries(map)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, ps]) => ({
      date,
      purchases: ps,
      totalAmount: ps.reduce((s, p) => s + p.amount, 0),
    }));
}

export default function HomeScreen() {
  const router = useRouter();
  const { selectedMonth, setSelectedMonth } = useUIStore();
  const { data: purchases, isLoading } = usePurchasesByMonth(selectedMonth);
  const { data: stats } = useMonthlyStats(selectedMonth);

  const sections = purchases ? groupByDate(purchases) : [];

  return (
    <View style={styles.container}>
      {/* 월 선택 헤더 */}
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

      {/* 이번 달 요약 */}
      {stats && (
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>이번 달 지출</Text>
          <Text style={styles.summaryAmount}>
            ₩{krw.format(stats.totalSpent)}
          </Text>
          {stats.totalBudget > 0 && (
            <View style={styles.budgetRow}>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(
                        (stats.totalSpent / stats.totalBudget) * 100,
                        100
                      )}%` as `${number}%`,
                      backgroundColor:
                        stats.totalSpent > stats.totalBudget
                          ? Colors.danger
                          : Colors.primary,
                    },
                  ]}
                />
              </View>
              <Text style={styles.budgetLabel}>
                예산 ₩{krw.format(stats.totalBudget)}
              </Text>
            </View>
          )}
        </Card>
      )}

      {isLoading ? (
        <LoadingSpinner />
      ) : sections.length === 0 ? (
        <EmptyState
          message="지출 내역이 없습니다"
          subMessage="+ 버튼을 눌러 지출을 기록해보세요"
        />
      ) : (
        <SectionList
          sections={sections.map((s) => ({
            ...s,
            data: s.purchases,
          }))}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PurchaseListItem purchase={item} />
          )}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionDate}>
                {format(new Date(section.date), 'M월 d일 (E)', { locale: ko })}
              </Text>
              <Text style={styles.sectionTotal}>
                ₩{krw.format(section.totalAmount)}
              </Text>
            </View>
          )}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled={false}
          ItemSeparatorComponent={() => <View style={{ height: 6 }} />}
          SectionSeparatorComponent={() => <View style={{ height: 8 }} />}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/modal/add')}
        activeOpacity={0.8}
      >
        <Text style={styles.fabLabel}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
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
  summaryCard: {
    margin: Spacing.md,
  },
  summaryLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  budgetRow: { marginTop: Spacing.sm, gap: 4 },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  budgetLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  sectionDate: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  sectionTotal: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  list: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  fabLabel: {
    fontSize: 28,
    color: Colors.white,
    lineHeight: 32,
  },
});

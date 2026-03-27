import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addMonths,
  subMonths,
  isSameDay,
} from 'date-fns';
import { ko } from 'date-fns/locale';
import { useUIStore } from '../store/uiStore';
import { usePurchasesByMonth } from '../hooks/usePurchases';
import { useMonthlyStats } from '../hooks/useMonthlyStats';
import { PurchaseListItem } from '../components/purchase/PurchaseListItem';
import { Colors } from '../constants/colors';
import { Spacing, FontSize, FontWeight, BorderRadius } from '../constants/spacing';
import type { PurchaseWithItem } from '../types';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const krw = new Intl.NumberFormat('ko-KR');

export default function CalendarScreen() {
  const { selectedMonth, setSelectedMonth } = useUIStore();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { data: purchases } = usePurchasesByMonth(selectedMonth);
  const { data: stats } = useMonthlyStats(selectedMonth);

  const days = eachDayOfInterval({
    start: startOfMonth(selectedMonth),
    end: endOfMonth(selectedMonth),
  });

  const firstDayOffset = getDay(days[0]);

  const selectedPurchases: PurchaseWithItem[] = selectedDate
    ? (purchases ?? []).filter((p) =>
        isSameDay(new Date(p.purchased_at), selectedDate)
      )
    : [];

  return (
    <View style={styles.container}>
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

      {/* 요일 헤더 */}
      <View style={styles.weekdayRow}>
        {WEEKDAYS.map((wd, i) => (
          <Text
            key={wd}
            style={[
              styles.weekday,
              i === 0 && styles.sunday,
              i === 6 && styles.saturday,
            ]}
          >
            {wd}
          </Text>
        ))}
      </View>

      {/* 날짜 그리드 */}
      <View style={styles.grid}>
        {Array.from({ length: firstDayOffset }).map((_, i) => (
          <View key={`empty-${i}`} style={styles.dayCell} />
        ))}
        {days.map((day) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const amount = stats?.byDate[dateKey];
          const isSelected = selectedDate
            ? isSameDay(day, selectedDate)
            : false;
          const isToday = isSameDay(day, new Date());

          return (
            <TouchableOpacity
              key={dateKey}
              style={[
                styles.dayCell,
                isSelected && styles.dayCellSelected,
                isToday && !isSelected && styles.dayCellToday,
              ]}
              onPress={() =>
                setSelectedDate(isSameDay(day, selectedDate ?? new Date(-1)) ? null : day)
              }
            >
              <Text
                style={[
                  styles.dayNumber,
                  getDay(day) === 0 && styles.sunday,
                  getDay(day) === 6 && styles.saturday,
                  isSelected && styles.dayNumberSelected,
                ]}
              >
                {day.getDate()}
              </Text>
              {amount ? (
                <Text style={styles.dayAmount} numberOfLines={1}>
                  {krw.format(amount)}
                </Text>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 선택된 날의 내역 */}
      {selectedDate && (
        <ScrollView style={styles.detail} contentContainerStyle={styles.detailContent}>
          <Text style={styles.detailHeader}>
            {format(selectedDate, 'M월 d일 (E)', { locale: ko })} 내역
          </Text>
          {selectedPurchases.length === 0 ? (
            <Text style={styles.noData}>지출 내역 없음</Text>
          ) : (
            selectedPurchases.map((p) => (
              <PurchaseListItem key={p.id} purchase={p} />
            ))
          )}
        </ScrollView>
      )}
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
  weekdayRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.surface,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  sunday: { color: Colors.danger },
  saturday: { color: Colors.primary },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.surface,
  },
  dayCell: {
    width: '14.285714%',
    aspectRatio: 0.85,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayCellSelected: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.sm,
  },
  dayCellToday: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.sm,
  },
  dayNumber: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  dayNumberSelected: { color: Colors.white, fontWeight: FontWeight.semibold },
  dayAmount: {
    fontSize: 9,
    color: Colors.primary,
    marginTop: 1,
  },
  detail: { flex: 1 },
  detailContent: { padding: Spacing.md, gap: 6 },
  detailHeader: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  noData: { fontSize: FontSize.sm, color: Colors.textSecondary },
});

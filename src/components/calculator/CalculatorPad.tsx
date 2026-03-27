import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/spacing';
import type { CalculatorKey } from '../../types';

const KEYS: CalculatorKey[][] = [
  ['C', '+/-', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['00', '0', '.', '='],
];

type Props = {
  expression: string;
  onKey: (key: CalculatorKey) => void;
};

function isOperator(k: CalculatorKey) {
  return ['÷', '×', '-', '+'].includes(k);
}

export function CalculatorPad({ expression, onKey }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.display}>
        <Text style={styles.expression} numberOfLines={1} adjustsFontSizeToFit>
          {expression || '0'}
        </Text>
      </View>

      {KEYS.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map((key) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.key,
                key === '=' && styles.keyEqual,
                isOperator(key) && styles.keyOperator,
                key === 'C' && styles.keyAction,
              ]}
              onPress={() => onKey(key)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.keyLabel,
                  key === '=' && styles.keyLabelEqual,
                  isOperator(key) && styles.keyLabelOperator,
                  key === 'C' && styles.keyLabelAction,
                ]}
              >
                {key}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.xs },
  display: {
    backgroundColor: Colors.gray100,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'flex-end',
    marginBottom: Spacing.xs,
  },
  expression: {
    fontSize: FontSize.xxxl,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  row: { flexDirection: 'row', gap: Spacing.xs },
  key: {
    flex: 1,
    height: 60,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyEqual: { backgroundColor: Colors.primary },
  keyOperator: { backgroundColor: Colors.primaryLight },
  keyAction: { backgroundColor: Colors.gray200 },
  keyLabel: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.medium,
    color: Colors.textPrimary,
  },
  keyLabelEqual: { color: Colors.white },
  keyLabelOperator: { color: Colors.primary },
  keyLabelAction: { color: Colors.textSecondary },
});

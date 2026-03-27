import React from 'react';
import { View, StyleSheet, type ViewProps } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, BorderRadius } from '../../constants/spacing';

type Props = ViewProps & {
  children: React.ReactNode;
  padding?: number;
};

export function Card({ children, padding, style, ...rest }: Props) {
  return (
    <View
      style={[styles.card, padding !== undefined && { padding }, style]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
});

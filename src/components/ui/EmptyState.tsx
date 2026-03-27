import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';
import { Spacing, FontSize } from '../../constants/spacing';

type Props = {
  message: string;
  subMessage?: string;
};

export function EmptyState({ message, subMessage }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      {subMessage && <Text style={styles.subMessage}>{subMessage}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  message: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  subMessage: {
    marginTop: Spacing.sm,
    fontSize: FontSize.sm,
    color: Colors.textDisabled,
    textAlign: 'center',
  },
});

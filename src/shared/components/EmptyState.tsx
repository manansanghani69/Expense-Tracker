import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {theme} from '../theme';

type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({title, description}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>₹</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
  },
  emoji: {
    fontSize: 28,
  },
  title: {
    fontSize: theme.typography.section,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  description: {
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});

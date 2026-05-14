import React, {PropsWithChildren} from 'react';
import {StyleSheet, Text, View, ViewStyle} from 'react-native';

import {theme} from '../theme';

type CardProps = PropsWithChildren<{
  title?: string;
  subtitle?: string;
  style?: ViewStyle;
}>;

export function Card({title, subtitle, style, children}: CardProps) {
  return (
    <View style={[styles.card, style]}>
      {(title || subtitle) && (
        <View style={styles.header}>
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadow,
  },
  header: {
    marginBottom: theme.spacing.md,
    gap: 4,
  },
  title: {
    fontSize: theme.typography.section,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  subtitle: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
});

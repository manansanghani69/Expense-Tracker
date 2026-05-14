import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

import {CATEGORY_META, CategoryId} from '../constants/categories';
import {theme} from '../theme';

type CategoryBadgeProps = {
  category: CategoryId;
  selected?: boolean;
  onPress?: () => void;
  compact?: boolean;
};

export function CategoryBadge({
  category,
  selected,
  onPress,
  compact,
}: CategoryBadgeProps) {
  const meta = CATEGORY_META[category];

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({pressed}) => [
        styles.badge,
        {
          backgroundColor: selected ? meta.color : meta.accent,
          borderColor: selected ? meta.color : 'transparent',
          opacity: pressed ? 0.9 : 1,
        },
        compact ? styles.compactBadge : null,
      ]}>
      <View
        style={[
          styles.iconWrap,
          {backgroundColor: selected ? '#FFFFFF26' : theme.colors.surface},
        ]}>
        <Text style={styles.icon}>{meta.icon}</Text>
      </View>
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          {color: selected ? theme.colors.surface : theme.colors.textPrimary},
          compact ? styles.compactLabel : null,
        ]}>
        {category}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: theme.radii.md,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  compactBadge: {
    paddingVertical: theme.spacing.xs,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: theme.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 14,
  },
  label: {
    fontSize: theme.typography.caption,
    fontWeight: '700',
    flexShrink: 1,
  },
  compactLabel: {
    fontSize: theme.typography.tiny,
  },
});

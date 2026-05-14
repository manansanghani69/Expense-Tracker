import React from 'react';
import {StyleSheet, View} from 'react-native';

import {theme} from '../theme';

type ProgressBarProps = {
  progress: number;
  color?: string;
};

export function ProgressBar({
  progress,
  color = theme.colors.primary,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(progress, 1));

  return (
    <View style={styles.track}>
      <View
        style={[
          styles.fill,
          {
            width: `${clamped * 100}%`,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 12,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: theme.radii.pill,
  },
});

import React, {useMemo, useState} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {Bar, CartesianChart, Pie, PolarChart} from 'victory-native';

import {Card} from '../../../shared/components/Card';
import {EmptyState} from '../../../shared/components/EmptyState';
import {Screen} from '../../../shared/components/Screen';
import {CATEGORY_META} from '../../../shared/constants/categories';
import {theme} from '../../../shared/theme';
import {formatCurrency} from '../../../shared/utils/currency';
import {
  buildPieChartData,
  buildTrendChartData,
  ChartTimeframe,
  TIMEFRAME_OPTIONS,
} from '../utils/chartData';
import {useAppSelector} from '../../../store';

export function ChartsScreen() {
  const expenses = useAppSelector(state => state.expenses.items);
  const [timeframe, setTimeframe] = useState<ChartTimeframe>('month');

  const pieData = useMemo(
    () => buildPieChartData(expenses, timeframe),
    [expenses, timeframe],
  );
  const trendData = useMemo(
    () => buildTrendChartData(expenses, timeframe),
    [expenses, timeframe],
  );
  const hasExpenses = expenses.length > 0;

  return (
    <Screen>
      <View style={styles.timeframeRow}>
        {TIMEFRAME_OPTIONS.map(option => (
          <Text
            key={option.key}
            onPress={() => setTimeframe(option.key)}
            style={[
              styles.timeframeChip,
              option.key === timeframe ? styles.timeframeChipActive : null,
            ]}>
            {option.label}
          </Text>
        ))}
      </View>

      {!hasExpenses ? (
        <EmptyState
          title="No chart data yet"
          description="Add a few expenses to unlock category breakdown and spending trends."
        />
      ) : null}

      <Card
        title="Spending Breakdown"
        subtitle="Category share for the selected timeframe.">
        {pieData.length ? (
          <>
            <View style={styles.pieChartWrap}>
              <PolarChart
                data={pieData}
                labelKey="label"
                valueKey="value"
                colorKey="color"
                containerStyle={styles.chartContainer}>
                <Pie.Chart innerRadius="60%" startAngle={-90} />
              </PolarChart>
            </View>

            <View style={styles.legend}>
              {pieData.map(item => (
                <View key={item.label} style={styles.legendRow}>
                  <View style={styles.legendLabelWrap}>
                    <View
                      style={[
                        styles.legendDot,
                        {backgroundColor: CATEGORY_META[item.label].color},
                      ]}
                    />
                    <Text style={styles.legendLabel}>{item.label}</Text>
                  </View>
                  <Text style={styles.legendValue}>
                    {formatCurrency(item.value)}
                  </Text>
                </View>
              ))}
            </View>
          </>
        ) : (
          <EmptyState
            title="No spending in this timeframe"
            description="Switch the timeframe or add expenses in this period to populate the pie chart."
          />
        )}
      </Card>

      <Card
        title="Spending Trend"
        subtitle="Bar view of how expenses accumulate across the selected timeframe.">
        {trendData.some(item => item.amount > 0) ? (
          <>
            <View style={styles.barChartWrap}>
              <CartesianChart
                data={trendData}
                domainPadding={{left: 18, right: 18, top: 24}}
                padding={{bottom: 12, left: 8, right: 8, top: 12}}
                xKey="label"
                yKeys={['amount']}>
                {({points, chartBounds}) => (
                  <Bar
                    barWidth={timeframe === 'month' ? 8 : undefined}
                    chartBounds={chartBounds}
                    color={theme.colors.primary}
                    points={points.amount}
                    roundedCorners={{topLeft: 8, topRight: 8}}
                  />
                )}
              </CartesianChart>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.axisPreview}>
              <View style={styles.axisPreviewRow}>
                {trendData.map(item => (
                  <View key={item.label} style={styles.axisPreviewItem}>
                    <Text style={styles.axisPreviewLabel}>{item.label}</Text>
                    <Text style={styles.axisPreviewValue}>
                      {formatCurrency(item.amount)}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </>
        ) : (
          <EmptyState
            title="No trend data in this timeframe"
            description="There are no expenses to plot for this selection yet."
          />
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  timeframeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  timeframeChip: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.radii.pill,
    color: theme.colors.textPrimary,
    fontSize: theme.typography.caption,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  timeframeChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
    color: theme.colors.surface,
  },
  pieChartWrap: {
    height: 260,
  },
  chartContainer: {
    height: 260,
  },
  legend: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: theme.radii.pill,
  },
  legendLabel: {
    color: theme.colors.textPrimary,
    fontSize: theme.typography.body,
    fontWeight: '600',
  },
  legendValue: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    fontWeight: '700',
  },
  barChartWrap: {
    height: 240,
  },
  axisPreview: {
    marginTop: theme.spacing.md,
  },
  axisPreviewRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  axisPreviewItem: {
    minWidth: 72,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.surfaceAlt,
    padding: theme.spacing.sm,
  },
  axisPreviewLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.tiny,
  },
  axisPreviewValue: {
    marginTop: 4,
    color: theme.colors.textPrimary,
    fontSize: theme.typography.caption,
    fontWeight: '700',
  },
});

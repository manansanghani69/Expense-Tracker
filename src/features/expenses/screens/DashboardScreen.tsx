import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

import {RootStackParamList} from '../../../navigation/types';
import {Card} from '../../../shared/components/Card';
import {Button} from '../../../shared/components/Button';
import {CategoryBadge} from '../../../shared/components/CategoryBadge';
import {EmptyState} from '../../../shared/components/EmptyState';
import {ProgressBar} from '../../../shared/components/ProgressBar';
import {Screen} from '../../../shared/components/Screen';
import {EXPENSE_CATEGORIES} from '../../../shared/constants/categories';
import {theme} from '../../../shared/theme';
import {formatCurrency} from '../../../shared/utils/currency';
import {
  getCurrentMonthExpenses,
  getCurrentMonthTotalsByCategory,
  getTotalBudget,
  sumExpenses,
} from '../utils/analytics';
import {useAppSelector} from '../../../store';

export function DashboardScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const expenses = useAppSelector(state => state.expenses.items);
  const budgets = useAppSelector(state => state.budget.categoryBudgets);

  const monthExpenses = getCurrentMonthExpenses(expenses);
  const totalSpent = sumExpenses(monthExpenses);
  const totalBudget = getTotalBudget(budgets);
  const categoryTotals = getCurrentMonthTotalsByCategory(expenses);
  const progress = totalBudget > 0 ? totalSpent / totalBudget : 0;
  const hasAnyBudget = totalBudget > 0;
  const hasAnyExpense = monthExpenses.length > 0;

  return (
    <Screen>
      <Card
        title="Monthly Overview"
        subtitle="Track current month spending against your planned budget.">
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.statLabel}>Spent</Text>
            <Text style={styles.statValue}>{formatCurrency(totalSpent)}</Text>
          </View>
          <View style={styles.alignEnd}>
            <Text style={styles.statLabel}>Budget</Text>
            <Text style={styles.statValue}>{formatCurrency(totalBudget)}</Text>
          </View>
        </View>
        <View style={styles.progressBlock}>
          <ProgressBar
            progress={progress}
            color={
              progress >= 1
                ? theme.colors.danger
                : progress >= 0.8
                  ? theme.colors.warning
                  : theme.colors.primary
            }
          />
          <View style={styles.rowBetween}>
            <Text style={styles.progressLabel}>
              {hasAnyBudget
                ? `${Math.min(progress * 100, 100).toFixed(0)}% of budget used`
                : 'Set category budgets to start tracking progress'}
            </Text>
            <Text style={styles.progressLabel}>
              {formatCurrency(Math.max(totalBudget - totalSpent, 0))} left
            </Text>
          </View>
        </View>
        <Button
          title="Add Expense"
          onPress={() => navigation.navigate('ExpenseEditor')}
        />
      </Card>

      {!hasAnyBudget && !hasAnyExpense ? (
        <EmptyState
          title="Nothing tracked yet"
          description="Set a budget and add your first expense to see progress, category cards, and charts."
        />
      ) : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Category Budgets</Text>
        <Text style={styles.sectionSubtitle}>Current month snapshot</Text>
      </View>

      {EXPENSE_CATEGORIES.map(category => {
        const spent = categoryTotals[category];
        const budget = budgets[category];
        const remaining = Math.max(budget - spent, 0);
        const categoryProgress = budget > 0 ? spent / budget : 0;

        return (
          <Card key={category} style={styles.categoryCard}>
            <View style={styles.rowBetween}>
              <CategoryBadge category={category} compact />
              <Text style={styles.remainingText}>
                {budget > 0
                  ? `${formatCurrency(remaining)} left`
                  : 'Budget not set'}
              </Text>
            </View>
            <View style={styles.categoryStats}>
              <View>
                <Text style={styles.categoryLabel}>Spent</Text>
                <Text style={styles.categoryValue}>{formatCurrency(spent)}</Text>
              </View>
              <View>
                <Text style={styles.categoryLabel}>Budget</Text>
                <Text style={styles.categoryValue}>{formatCurrency(budget)}</Text>
              </View>
            </View>
            <ProgressBar
              progress={categoryProgress}
              color={
                categoryProgress >= 1
                  ? theme.colors.danger
                  : categoryProgress >= 0.8
                    ? theme.colors.warning
                    : theme.colors.primary
              }
            />
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alignEnd: {
    alignItems: 'flex-end',
  },
  statLabel: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  statValue: {
    marginTop: theme.spacing.xs,
    fontSize: theme.typography.title,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  progressBlock: {
    gap: theme.spacing.sm,
    marginVertical: theme.spacing.lg,
  },
  progressLabel: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  sectionHeader: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: theme.typography.section,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  categoryCard: {
    gap: theme.spacing.md,
  },
  remainingText: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  categoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryLabel: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  categoryValue: {
    marginTop: 4,
    fontSize: theme.typography.body,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
});

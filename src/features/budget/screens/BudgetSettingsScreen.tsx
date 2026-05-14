import React, {useEffect, useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {Button} from '../../../shared/components/Button';
import {Card} from '../../../shared/components/Card';
import {EmptyState} from '../../../shared/components/EmptyState';
import {InputField} from '../../../shared/components/InputField';
import {Screen} from '../../../shared/components/Screen';
import {EXPENSE_CATEGORIES, CategoryId} from '../../../shared/constants/categories';
import {theme} from '../../../shared/theme';
import {formatCurrency} from '../../../shared/utils/currency';
import {clearBudgets, setCategoryBudgets} from '../budgetSlice';
import {useAppDispatch, useAppSelector} from '../../../store';

export function BudgetSettingsScreen() {
  const dispatch = useAppDispatch();
  const budgets = useAppSelector(state => state.budget.categoryBudgets);

  const [draftBudgets, setDraftBudgets] = useState<Record<CategoryId, string>>({
    Food: '0',
    Travel: '0',
    Bills: '0',
    Shopping: '0',
    Health: '0',
    Other: '0',
  });

  useEffect(() => {
    setDraftBudgets({
      Food: `${budgets.Food}`,
      Travel: `${budgets.Travel}`,
      Bills: `${budgets.Bills}`,
      Shopping: `${budgets.Shopping}`,
      Health: `${budgets.Health}`,
      Other: `${budgets.Other}`,
    });
  }, [budgets]);

  const parsedBudgets = useMemo(
    () =>
      EXPENSE_CATEGORIES.reduce((accumulator, category) => {
        const parsed = Number(draftBudgets[category]);
        accumulator[category] =
          Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
        return accumulator;
      }, {} as Record<CategoryId, number>),
    [draftBudgets],
  );

  const totalBudget = Object.values(parsedBudgets).reduce(
    (sum, value) => sum + value,
    0,
  );

  const hasNoBudget = totalBudget === 0;

  return (
    <Screen>
      <Card
        title="Budget Overview"
        subtitle="Define monthly category budgets used across dashboard summaries and notifications.">
        <Text style={styles.totalLabel}>Total Monthly Budget</Text>
        <Text style={styles.totalValue}>{formatCurrency(totalBudget)}</Text>
      </Card>

      {hasNoBudget ? (
        <EmptyState
          title="No budgets set"
          description="Enter monthly limits for any category to start tracking remaining budget and threshold alerts."
        />
      ) : null}

      <Card title="Category Limits">
        <View style={styles.inputs}>
          {EXPENSE_CATEGORIES.map(category => (
            <InputField
              key={category}
              keyboardType="numeric"
              label={`${category} Budget`}
              onChangeText={value =>
                setDraftBudgets(current => ({
                  ...current,
                  [category]: value.replace(/[^0-9.]/g, ''),
                }))
              }
              placeholder="0"
              value={draftBudgets[category]}
            />
          ))}
        </View>

        <View style={styles.actions}>
          <Button
            title="Save Budgets"
            onPress={() => dispatch(setCategoryBudgets(parsedBudgets))}
          />
          <Button
            title="Clear All"
            variant="ghost"
            onPress={() => dispatch(clearBudgets())}
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  totalLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
  },
  totalValue: {
    marginTop: theme.spacing.xs,
    color: theme.colors.textPrimary,
    fontSize: theme.typography.display,
    fontWeight: '800',
  },
  inputs: {
    gap: theme.spacing.md,
  },
  actions: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.md,
  },
});

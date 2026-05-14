import React, {useMemo, useState} from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Swipeable} from 'react-native-gesture-handler';

import {RootStackParamList} from '../../../navigation/types';
import {Button} from '../../../shared/components/Button';
import {Card} from '../../../shared/components/Card';
import {CategoryBadge} from '../../../shared/components/CategoryBadge';
import {EmptyState} from '../../../shared/components/EmptyState';
import {EXPENSE_CATEGORIES, CategoryId} from '../../../shared/constants/categories';
import {theme} from '../../../shared/theme';
import {formatCurrency} from '../../../shared/utils/currency';
import {formatDisplayDate} from '../../../shared/utils/date';
import {deleteExpense} from '../expensesSlice';
import {Expense} from '../types';
import {filterExpenses} from '../utils/analytics';
import {useAppDispatch, useAppSelector} from '../../../store';

type PickerTarget = 'start' | 'end' | null;
type FilterCategory = CategoryId | 'All';

export function ExpensesListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const expenses = useAppSelector(state => state.expenses.items);

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);

  const filteredExpenses = useMemo(
    () =>
      filterExpenses(expenses, {
        category: selectedCategory,
        startDate,
        endDate,
      }),
    [endDate, expenses, selectedCategory, startDate],
  );

  const renderItem = ({item}: {item: Expense}) => (
    <Swipeable
      overshootRight={false}
      renderRightActions={() => (
        <Pressable
          onPress={() => dispatch(deleteExpense(item.id))}
          style={styles.deleteAction}>
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      )}>
      <Pressable
        onPress={() =>
          navigation.navigate('ExpenseEditor', {
            expenseId: item.id,
          })
        }>
        <Card style={styles.expenseCard}>
          <View style={styles.expenseHeader}>
            <View style={styles.expenseMeta}>
              <CategoryBadge category={item.category} compact />
              <Text style={styles.expenseDate}>{formatDisplayDate(item.date)}</Text>
            </View>
            <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
          </View>
          <Text style={styles.note}>
            {item.note || 'No note added for this expense.'}
          </Text>
        </Card>
      </Pressable>
    </Swipeable>
  );

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={styles.content}
        data={filteredExpenses}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          <EmptyState
            title="No expenses found"
            description="Adjust your filters or add a new expense to start building your history."
          />
        }
        ListHeaderComponent={
          <View style={styles.headerContent}>
            <Button
              title="Add Expense"
              onPress={() => navigation.navigate('ExpenseEditor')}
            />

            <Card title="Filters" subtitle="Refine by category and date range.">
              <View style={styles.filterChips}>
                {(['All', ...EXPENSE_CATEGORIES] as FilterCategory[]).map(category => (
                  <Pressable
                    key={category}
                    onPress={() => setSelectedCategory(category)}
                    style={[
                      styles.filterChip,
                      selectedCategory === category ? styles.filterChipActive : null,
                    ]}>
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedCategory === category
                          ? styles.filterChipTextActive
                          : null,
                      ]}>
                      {category}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.dateFilters}>
                <Pressable
                  onPress={() => setPickerTarget('start')}
                  style={styles.dateFilterButton}>
                  <Text style={styles.dateFilterLabel}>Start Date</Text>
                  <Text style={styles.dateFilterValue}>
                    {startDate ? formatDisplayDate(startDate) : 'Any'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setPickerTarget('end')}
                  style={styles.dateFilterButton}>
                  <Text style={styles.dateFilterLabel}>End Date</Text>
                  <Text style={styles.dateFilterValue}>
                    {endDate ? formatDisplayDate(endDate) : 'Any'}
                  </Text>
                </Pressable>
              </View>

              {(startDate || endDate) && (
                <Button
                  title="Clear Dates"
                  variant="ghost"
                  onPress={() => {
                    setStartDate(null);
                    setEndDate(null);
                  }}
                />
              )}
            </Card>

            {pickerTarget ? (
              <DateTimePicker
                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                mode="date"
                value={
                  (pickerTarget === 'start' ? startDate : endDate) ?? new Date()
                }
                onChange={(_, selectedDate) => {
                  if (Platform.OS !== 'ios') {
                    setPickerTarget(null);
                  }

                  if (!selectedDate) {
                    return;
                  }

                  if (pickerTarget === 'start') {
                    setStartDate(selectedDate);
                  } else {
                    setEndDate(selectedDate);
                  }
                }}
              />
            ) : null}
          </View>
        }
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
  },
  headerContent: {
    gap: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.pill,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterChipText: {
    color: theme.colors.textPrimary,
    fontSize: theme.typography.caption,
    fontWeight: '700',
  },
  filterChipTextActive: {
    color: theme.colors.surface,
  },
  dateFilters: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  dateFilterButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  dateFilterLabel: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  dateFilterValue: {
    marginTop: 4,
    fontSize: theme.typography.body,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  expenseCard: {
    marginBottom: theme.spacing.md,
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  expenseMeta: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  expenseDate: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  amount: {
    fontSize: theme.typography.section,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  note: {
    marginTop: theme.spacing.md,
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: 22,
  },
  deleteAction: {
    width: 96,
    marginBottom: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radii.lg,
    backgroundColor: theme.colors.danger,
  },
  deleteText: {
    color: theme.colors.surface,
    fontWeight: '700',
  },
});

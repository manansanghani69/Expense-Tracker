import React, {useEffect, useMemo, useState} from 'react';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {NativeStackScreenProps} from '@react-navigation/native-stack';

import {RootStackParamList} from '../../../navigation/types';
import {Button} from '../../../shared/components/Button';
import {CategoryBadge} from '../../../shared/components/CategoryBadge';
import {EmptyState} from '../../../shared/components/EmptyState';
import {InputField} from '../../../shared/components/InputField';
import {Screen} from '../../../shared/components/Screen';
import {EXPENSE_CATEGORIES, CategoryId} from '../../../shared/constants/categories';
import {theme} from '../../../shared/theme';
import {formatDisplayDate} from '../../../shared/utils/date';
import {addExpense, updateExpense} from '../expensesSlice';
import {useAppDispatch, useAppSelector} from '../../../store';

type Props = NativeStackScreenProps<RootStackParamList, 'ExpenseEditor'>;

export function AddEditExpenseScreen({navigation, route}: Props) {
  const dispatch = useAppDispatch();
  const expenseId = route.params?.expenseId;
  const existingExpense = useAppSelector(state =>
    state.expenses.items.find(item => item.id === expenseId),
  );

  const isEdit = Boolean(expenseId);

  const [amount, setAmount] = useState(existingExpense ? `${existingExpense.amount}` : '');
  const [category, setCategory] = useState<CategoryId>(
    existingExpense?.category ?? 'Food',
  );
  const [date, setDate] = useState(
    existingExpense ? new Date(existingExpense.date) : new Date(),
  );
  const [note, setNote] = useState(existingExpense?.note ?? '');
  const [showPicker, setShowPicker] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Edit Expense' : 'Add Expense',
    });
  }, [isEdit, navigation]);

  const parsedAmount = Number(amount);
  const amountError = useMemo(() => {
    if (!amount.trim()) {
      return 'Amount is required.';
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return 'Enter a valid amount greater than zero.';
    }

    return undefined;
  }, [amount, parsedAmount, submitted]);

  if (isEdit && !existingExpense) {
    return (
      <Screen>
        <EmptyState
          title="Expense not found"
          description="The selected expense no longer exists. Go back and choose another item."
        />
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  const onSave = () => {
    setSubmitted(true);

    if (amountError) {
      return;
    }

    const payload = {
      amount: parsedAmount,
      category,
      date: date.toISOString(),
      note,
    };

    if (isEdit && expenseId) {
      dispatch(updateExpense({id: expenseId, changes: payload}));
    } else {
      dispatch(addExpense(payload));
    }

    navigation.goBack();
  };

  return (
    <Screen>
      <InputField
        keyboardType="numeric"
        label="Amount (INR)"
        onChangeText={value => setAmount(value.replace(/[^0-9.]/g, ''))}
        placeholder="Enter amount"
        value={amount}
        error={submitted ? amountError : undefined}
      />

      <View style={styles.block}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {EXPENSE_CATEGORIES.map(item => (
            <View key={item} style={styles.categoryCell}>
              <CategoryBadge
                category={item}
                selected={category === item}
                onPress={() => setCategory(item)}
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Date</Text>
        <Pressable onPress={() => setShowPicker(true)} style={styles.dateButton}>
          <Text style={styles.dateValue}>{formatDisplayDate(date)}</Text>
          <Text style={styles.dateHint}>Tap to change</Text>
        </Pressable>
        {showPicker ? (
          <DateTimePicker
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            mode="date"
            value={date}
            onChange={(_, selectedDate) => {
              if (Platform.OS !== 'ios') {
                setShowPicker(false);
              }
              if (selectedDate) {
                setDate(selectedDate);
              }
            }}
          />
        ) : null}
      </View>

      <InputField
        label="Note (optional)"
        multiline
        onChangeText={setNote}
        placeholder="Add description, merchant, or context"
        value={note}
      />

      <Button title={isEdit ? 'Update Expense' : 'Save Expense'} onPress={onSave} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: theme.spacing.sm,
  },
  label: {
    fontSize: theme.typography.caption,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  categoryCell: {
    width: '50%',
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  dateButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    padding: theme.spacing.md,
    gap: 4,
  },
  dateValue: {
    fontSize: theme.typography.body,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  dateHint: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
});

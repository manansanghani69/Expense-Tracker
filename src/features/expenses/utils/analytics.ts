import {
  CategoryId,
  createZeroCategoryRecord,
} from '../../../shared/constants/categories';
import {
  getMonthRange,
  isSameMonth,
  isWithinRange,
} from '../../../shared/utils/date';
import {Expense} from '../types';

export const sortExpensesByDateDesc = (expenses: Expense[]) =>
  [...expenses].sort(
    (left, right) =>
      new Date(right.date).getTime() - new Date(left.date).getTime(),
  );

export const filterExpenses = (
  expenses: Expense[],
  filters: {
    category?: CategoryId | 'All';
    startDate?: Date | null;
    endDate?: Date | null;
  } = {},
) =>
  sortExpensesByDateDesc(
    expenses.filter(expense => {
      const categoryMatches =
        !filters.category ||
        filters.category === 'All' ||
        expense.category === filters.category;

      return (
        categoryMatches &&
        isWithinRange(expense.date, filters.startDate, filters.endDate)
      );
    }),
  );

export const sumExpenses = (expenses: Expense[]) =>
  expenses.reduce((sum, expense) => sum + expense.amount, 0);

export const getCurrentMonthExpenses = (expenses: Expense[], base = new Date()) => {
  const {start, end} = getMonthRange(base);
  return expenses.filter(expense => isWithinRange(expense.date, start, end));
};

export const getMonthExpenses = (expenses: Expense[], base = new Date()) =>
  expenses.filter(expense => isSameMonth(expense.date, base));

export const getTotalsByCategory = (expenses: Expense[]) =>
  expenses.reduce((totals, expense) => {
    totals[expense.category] += expense.amount;
    return totals;
  }, createZeroCategoryRecord());

export const getCurrentMonthTotalsByCategory = (
  expenses: Expense[],
  base = new Date(),
) => getTotalsByCategory(getCurrentMonthExpenses(expenses, base));

export const getTotalBudget = (budgets: Record<CategoryId, number>) =>
  Object.values(budgets).reduce((sum, value) => sum + value, 0);

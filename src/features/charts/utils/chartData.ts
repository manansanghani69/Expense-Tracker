import {CATEGORY_META, EXPENSE_CATEGORIES} from '../../../shared/constants/categories';
import {
  endOfDay,
  getMonthRange,
  getWeekRange,
  getYearRange,
  startOfDay,
} from '../../../shared/utils/date';
import {Expense} from '../../expenses/types';
import {filterExpenses} from '../../expenses/utils/analytics';

export type ChartTimeframe = 'week' | 'month' | 'year';

export const TIMEFRAME_OPTIONS: {key: ChartTimeframe; label: string}[] = [
  {key: 'week', label: 'This Week'},
  {key: 'month', label: 'This Month'},
  {key: 'year', label: 'This Year'},
];

const getRangeForTimeframe = (timeframe: ChartTimeframe, base = new Date()) => {
  if (timeframe === 'week') {
    return getWeekRange(base);
  }

  if (timeframe === 'year') {
    return getYearRange(base);
  }

  return getMonthRange(base);
};

export const getExpensesForTimeframe = (
  expenses: Expense[],
  timeframe: ChartTimeframe,
  base = new Date(),
) => {
  const range = getRangeForTimeframe(timeframe, base);
  return filterExpenses(expenses, {
    startDate: range.start,
    endDate: range.end,
  });
};

export const buildPieChartData = (
  expenses: Expense[],
  timeframe: ChartTimeframe,
  base = new Date(),
) => {
  const scopedExpenses = getExpensesForTimeframe(expenses, timeframe, base);

  return EXPENSE_CATEGORIES.map(category => ({
    label: category,
    value: scopedExpenses
      .filter(expense => expense.category === category)
      .reduce((sum, expense) => sum + expense.amount, 0),
    color: CATEGORY_META[category].color,
  })).filter(item => item.value > 0);
};

export const buildTrendChartData = (
  expenses: Expense[],
  timeframe: ChartTimeframe,
  base = new Date(),
) => {
  const scopedExpenses = getExpensesForTimeframe(expenses, timeframe, base);

  if (timeframe === 'week') {
    const {start} = getWeekRange(base);

    return Array.from({length: 7}, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);

      return {
        label: date.toLocaleDateString('en-IN', {weekday: 'short'}),
        amount: scopedExpenses
          .filter(expense => {
            const expenseDate = startOfDay(expense.date);
            return expenseDate.getTime() === startOfDay(date).getTime();
          })
          .reduce((sum, expense) => sum + expense.amount, 0),
      };
    });
  }

  if (timeframe === 'year') {
    return Array.from({length: 12}, (_, monthIndex) => {
      const monthStart = new Date(base.getFullYear(), monthIndex, 1);
      const monthEnd = endOfDay(new Date(base.getFullYear(), monthIndex + 1, 0));

      return {
        label: monthStart.toLocaleDateString('en-IN', {month: 'short'}),
        amount: scopedExpenses
          .filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate >= monthStart && expenseDate <= monthEnd;
          })
          .reduce((sum, expense) => sum + expense.amount, 0),
      };
    });
  }

  const {start, end} = getMonthRange(base);
  const daysInMonth = end.getDate();

  return Array.from({length: daysInMonth}, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), index + 1);

    return {
      label: `${index + 1}`,
      amount: scopedExpenses
        .filter(expense => {
          const expenseDate = startOfDay(expense.date);
          return expenseDate.getTime() === startOfDay(date).getTime();
        })
        .reduce((sum, expense) => sum + expense.amount, 0),
    };
  });
};

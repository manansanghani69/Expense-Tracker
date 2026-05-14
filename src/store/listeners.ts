import {createListenerMiddleware, isAnyOf} from '@reduxjs/toolkit';

import {clearBudgets, setCategoryBudget, setCategoryBudgets} from '../features/budget/budgetSlice';
import {addExpense, deleteExpense, updateExpense} from '../features/expenses/expensesSlice';
import {syncBudgetAlertNotifications} from '../notifications/service';
import type {RootState} from './index';

export const listenerMiddleware = createListenerMiddleware();

export const startAppListeners = () => {
  listenerMiddleware.startListening({
    matcher: isAnyOf(
      addExpense,
      updateExpense,
      deleteExpense,
      setCategoryBudget,
      setCategoryBudgets,
      clearBudgets,
    ),
    effect: async (_, api) => {
      await syncBudgetAlertNotifications(api.getState() as RootState);
    },
  });
};

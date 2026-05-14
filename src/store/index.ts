import {configureStore} from '@reduxjs/toolkit';
import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';

import budgetReducer, {BudgetState} from '../features/budget/budgetSlice';
import expensesReducer, {ExpensesState} from '../features/expenses/expensesSlice';
import {getJSON, setJSON} from './storage';
import {listenerMiddleware, startAppListeners} from './listeners';

const STORAGE_KEYS = {
  expenses: 'persist:expenses',
  budget: 'persist:budget',
};

const preloadedState = {
  expenses: getJSON<ExpensesState>(STORAGE_KEYS.expenses) ?? {items: []},
  budget:
    getJSON<BudgetState>(STORAGE_KEYS.budget) ?? {
      categoryBudgets: {
        Food: 0,
        Travel: 0,
        Bills: 0,
        Shopping: 0,
        Health: 0,
        Other: 0,
      },
      updatedAt: null,
    },
};

export const store = configureStore({
  reducer: {
    expenses: expensesReducer,
    budget: budgetReducer,
  },
  preloadedState,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).prepend(listenerMiddleware.middleware),
});

store.subscribe(() => {
  const state = store.getState();
  setJSON(STORAGE_KEYS.expenses, state.expenses);
  setJSON(STORAGE_KEYS.budget, state.budget);
});

startAppListeners();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

import {createSlice, nanoid, PayloadAction} from '@reduxjs/toolkit';

import {CategoryId} from '../../shared/constants/categories';
import {Expense} from './types';

export type ExpensesState = {
  items: Expense[];
};

type ExpenseInput = {
  amount: number;
  category: CategoryId;
  date: string;
  note?: string;
};

const initialState: ExpensesState = {
  items: [],
};

const sanitizeAmount = (amount: number) =>
  Number.isFinite(amount) && amount > 0 ? Number(amount.toFixed(2)) : 0;

const trimNote = (note?: string) => note?.trim() ?? '';

export const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    addExpense: {
      reducer: (state, action: PayloadAction<Expense>) => {
        state.items.unshift(action.payload);
      },
      prepare: (input: ExpenseInput) => {
        const now = new Date().toISOString();
        return {
          payload: {
            id: nanoid(),
            amount: sanitizeAmount(input.amount),
            category: input.category,
            date: input.date,
            note: trimNote(input.note),
            createdAt: now,
            updatedAt: now,
          } satisfies Expense,
        };
      },
    },
    updateExpense: (
      state,
      action: PayloadAction<{id: string; changes: ExpenseInput}>,
    ) => {
      const expense = state.items.find(item => item.id === action.payload.id);
      if (!expense) {
        return;
      }

      expense.amount = sanitizeAmount(action.payload.changes.amount);
      expense.category = action.payload.changes.category;
      expense.date = action.payload.changes.date;
      expense.note = trimNote(action.payload.changes.note);
      expense.updatedAt = new Date().toISOString();
    },
    deleteExpense: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
  },
});

export const {addExpense, updateExpense, deleteExpense} = expensesSlice.actions;
export default expensesSlice.reducer;

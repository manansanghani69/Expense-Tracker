import {createSlice, PayloadAction} from '@reduxjs/toolkit';

import {
  CategoryId,
  createZeroCategoryRecord,
} from '../../shared/constants/categories';

export type BudgetState = {
  categoryBudgets: Record<CategoryId, number>;
  updatedAt: string | null;
};

const normalizeAmount = (value: number) =>
  Number.isFinite(value) && value >= 0 ? Number(value.toFixed(2)) : 0;

const initialState: BudgetState = {
  categoryBudgets: createZeroCategoryRecord(),
  updatedAt: null,
};

export const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    setCategoryBudget: (
      state,
      action: PayloadAction<{category: CategoryId; amount: number}>,
    ) => {
      state.categoryBudgets[action.payload.category] = normalizeAmount(
        action.payload.amount,
      );
      state.updatedAt = new Date().toISOString();
    },
    setCategoryBudgets: (
      state,
      action: PayloadAction<Record<CategoryId, number>>,
    ) => {
      state.categoryBudgets = {
        ...createZeroCategoryRecord(),
        ...Object.fromEntries(
          Object.entries(action.payload).map(([key, value]) => [
            key,
            normalizeAmount(value),
          ]),
        ),
      } as Record<CategoryId, number>;
      state.updatedAt = new Date().toISOString();
    },
    clearBudgets: state => {
      state.categoryBudgets = createZeroCategoryRecord();
      state.updatedAt = new Date().toISOString();
    },
  },
});

export const {setCategoryBudget, setCategoryBudgets, clearBudgets} =
  budgetSlice.actions;
export default budgetSlice.reducer;

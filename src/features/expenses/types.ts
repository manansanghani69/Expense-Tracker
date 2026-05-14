import {CategoryId} from '../../shared/constants/categories';

export type Expense = {
  id: string;
  amount: number;
  category: CategoryId;
  date: string;
  note: string;
  createdAt: string;
  updatedAt: string;
};

import {theme} from '../theme';

export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Bills',
  'Shopping',
  'Health',
  'Other',
] as const;

export type CategoryId = (typeof EXPENSE_CATEGORIES)[number];

export const CATEGORY_META: Record<
  CategoryId,
  {icon: string; color: string; accent: string}
> = {
  Food: {
    icon: '🍽',
    color: theme.colors.categoryFood,
    accent: '#FFF0EA',
  },
  Travel: {
    icon: '✈️',
    color: theme.colors.categoryTravel,
    accent: '#EEF3FF',
  },
  Bills: {
    icon: '💡',
    color: theme.colors.categoryBills,
    accent: '#FFF7DE',
  },
  Shopping: {
    icon: '🛍',
    color: theme.colors.categoryShopping,
    accent: '#F6EEFF',
  },
  Health: {
    icon: '💊',
    color: theme.colors.categoryHealth,
    accent: '#E9FAF6',
  },
  Other: {
    icon: '📦',
    color: theme.colors.categoryOther,
    accent: '#EEF1F4',
  },
};

export const createZeroCategoryRecord = () =>
  EXPENSE_CATEGORIES.reduce((accumulator, category) => {
    accumulator[category] = 0;
    return accumulator;
  }, {} as Record<CategoryId, number>);

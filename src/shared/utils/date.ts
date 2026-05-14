export const toDate = (value: string | Date) =>
  value instanceof Date ? value : new Date(value);

export const formatDisplayDate = (value: string | Date) =>
  toDate(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

export const formatMonthYear = (value: string | Date) =>
  toDate(value).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

export const getMonthKey = (value: string | Date) => {
  const date = toDate(value);
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  return `${date.getFullYear()}-${month}`;
};

export const isSameMonth = (left: string | Date, right: string | Date) =>
  getMonthKey(left) === getMonthKey(right);

export const isWithinRange = (
  value: string | Date,
  startDate?: Date | null,
  endDate?: Date | null,
) => {
  const date = toDate(value);

  if (startDate && date < startOfDay(startDate)) {
    return false;
  }

  if (endDate && date > endOfDay(endDate)) {
    return false;
  }

  return true;
};

export const startOfDay = (value: string | Date) => {
  const date = toDate(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

export const endOfDay = (value: string | Date) => {
  const date = toDate(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
};

export const getMonthRange = (base = new Date()) => {
  const start = new Date(base.getFullYear(), base.getMonth(), 1);
  const end = new Date(base.getFullYear(), base.getMonth() + 1, 0, 23, 59, 59, 999);
  return {start, end};
};

export const getWeekRange = (base = new Date()) => {
  const date = startOfDay(base);
  const weekday = date.getDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const start = new Date(date);
  start.setDate(date.getDate() + mondayOffset);
  const end = endOfDay(new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6));
  return {start, end};
};

export const getYearRange = (base = new Date()) => {
  const start = new Date(base.getFullYear(), 0, 1);
  const end = new Date(base.getFullYear(), 11, 31, 23, 59, 59, 999);
  return {start, end};
};

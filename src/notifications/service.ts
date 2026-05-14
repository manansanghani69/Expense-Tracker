import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';

import type {CategoryId} from '../shared/constants/categories';
import {formatCurrency} from '../shared/utils/currency';
import {formatMonthYear, getMonthKey} from '../shared/utils/date';
import {
  getCurrentMonthExpenses,
  getCurrentMonthTotalsByCategory,
  getTotalBudget,
  sumExpenses,
} from '../features/expenses/utils/analytics';
import type {RootState} from '../store';
import {getJSON, setJSON, storage} from '../store/storage';

const ALERT_STATE_KEY = 'notifications:budget-thresholds';
const CHANNEL_ID = 'budget-alerts';

type ThresholdLevel = '80' | '100';

type BudgetThresholdState = Record<
  string,
  {
    total?: ThresholdLevel;
    categories: Partial<Record<CategoryId, ThresholdLevel>>;
  }
>;

const ensureChannel = async () => {
  try {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: 'Budget Alerts',
      importance: AndroidImportance.HIGH,
    });
  } catch {
    return;
  }
};

const readThresholdState = () =>
  getJSON<BudgetThresholdState>(ALERT_STATE_KEY) ?? {};

const writeThresholdState = (value: BudgetThresholdState) => {
  setJSON(ALERT_STATE_KEY, value);
};

const getThresholdLevel = (spent: number, budget: number) => {
  if (budget <= 0) {
    return undefined;
  }

  const ratio = spent / budget;

  if (ratio >= 1) {
    return '100' as const;
  }

  if (ratio >= 0.8) {
    return '80' as const;
  }

  return undefined;
};

const notify = async (title: string, body: string) => {
  try {
    await ensureChannel();
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: CHANNEL_ID,
        pressAction: {
          id: 'default',
        },
      },
      ios: {
        sound: 'default',
      },
    });
  } catch {
    return;
  }
};

export const initializeNotifications = async () => {
  await ensureChannel();

  try {
    await notifee.requestPermission();
  } catch {}

  try {
    await messaging().registerDeviceForRemoteMessages();
  } catch {}

  try {
    await messaging().requestPermission();
  } catch {}

  try {
    const token = await messaging().getToken();
    if (token) {
      storage.set('notifications:fcm-token', token);
    }
  } catch {}
};

export const displayIncomingMessageNotification = async (
  remoteMessage: FirebaseMessagingTypes.RemoteMessage,
) => {
  await notify(
    remoteMessage.notification?.title ?? 'Expense Tracker',
    remoteMessage.notification?.body ??
      remoteMessage.data?.message ??
      'You have a new notification.',
  );
};

export const registerForegroundMessageHandler = () => {
  try {
    return messaging().onMessage(displayIncomingMessageNotification);
  } catch {
    return () => undefined;
  }
};

export const syncBudgetAlertNotifications = async (state: RootState) => {
  const baseDate = new Date();
  const monthKey = getMonthKey(baseDate);
  const monthLabel = formatMonthYear(baseDate);
  const categoryBudgets = state.budget.categoryBudgets;
  const currentMonthExpenses = getCurrentMonthExpenses(state.expenses.items, baseDate);
  const categorySpent = getCurrentMonthTotalsByCategory(state.expenses.items, baseDate);
  const totalSpent = sumExpenses(currentMonthExpenses);
  const totalBudget = getTotalBudget(categoryBudgets);

  const persisted = readThresholdState();
  const monthState = persisted[monthKey] ?? {categories: {}};
  const nextMonthState: BudgetThresholdState[string] = {
    total: monthState.total,
    categories: {...monthState.categories},
  };

  for (const [category, budget] of Object.entries(categoryBudgets) as [
    CategoryId,
    number,
  ][]) {
    const spent = categorySpent[category] ?? 0;
    const nextLevel = getThresholdLevel(spent, budget);
    const previousLevel = nextMonthState.categories[category];

    if (!nextLevel) {
      delete nextMonthState.categories[category];
      continue;
    }

    if (
      !previousLevel ||
      (previousLevel === '80' && nextLevel === '100')
    ) {
      await notify(
        `${category} budget reached ${nextLevel}%`,
        `${formatCurrency(spent)} spent out of ${formatCurrency(
          budget,
        )} for ${monthLabel}.`,
      );
    }

    nextMonthState.categories[category] = nextLevel;
  }

  const totalLevel = getThresholdLevel(totalSpent, totalBudget);
  if (!totalLevel) {
    delete nextMonthState.total;
  } else {
    if (!nextMonthState.total || (nextMonthState.total === '80' && totalLevel === '100')) {
      await notify(
        `Overall budget reached ${totalLevel}%`,
        `${formatCurrency(totalSpent)} spent out of ${formatCurrency(
          totalBudget,
        )} for ${monthLabel}.`,
      );
    }

    nextMonthState.total = totalLevel;
  }

  persisted[monthKey] = nextMonthState;
  writeThresholdState(persisted);
};

import React from 'react';
import {Text} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {BudgetSettingsScreen} from '../features/budget/screens/BudgetSettingsScreen';
import {ChartsScreen} from '../features/charts/screens/ChartsScreen';
import {AddEditExpenseScreen} from '../features/expenses/screens/AddEditExpenseScreen';
import {DashboardScreen} from '../features/expenses/screens/DashboardScreen';
import {ExpensesListScreen} from '../features/expenses/screens/ExpensesListScreen';
import {theme} from '../shared/theme';
import {BottomTabParamList, RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<BottomTabParamList>();

const TAB_META: Record<keyof BottomTabParamList, {icon: string; title: string}> = {
  Dashboard: {icon: '🏠', title: 'Dashboard'},
  Expenses: {icon: '🧾', title: 'Expenses'},
  Charts: {icon: '📊', title: 'Charts'},
  Budget: {icon: '🎯', title: 'Budget'},
};

function TabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: true,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          height: 72,
          paddingBottom: 10,
          paddingTop: 10,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        },
        tabBarIcon: ({color}) => (
          <Text style={{fontSize: 18, color}}>{TAB_META[route.name].icon}</Text>
        ),
        title: TAB_META[route.name].title,
        headerStyle: {
          backgroundColor: theme.colors.background,
        },
        headerShadowVisible: false,
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '700',
        },
      })}>
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Expenses" component={ExpensesListScreen} />
      <Tab.Screen name="Charts" component={ChartsScreen} />
      <Tab.Screen name="Budget" component={BudgetSettingsScreen} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {backgroundColor: theme.colors.background},
        headerShadowVisible: false,
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {fontWeight: '700'},
      }}>
      <Stack.Screen
        name="Tabs"
        component={TabsNavigator}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="ExpenseEditor"
        component={AddEditExpenseScreen}
        options={{title: 'Expense'}}
      />
    </Stack.Navigator>
  );
}

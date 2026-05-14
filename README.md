# Expense Tracker

Offline-first React Native expense tracker built with:

- React Native `0.85.3`
- Redux Toolkit
- MMKV persistence
- React Navigation
- Victory Native charts
- Firebase Cloud Messaging hooks
- Notifee local budget alerts

## Features

- Dashboard with monthly budget progress and category cards
- Add/edit expense flow with category selection, date picker, and notes
- Expense list with category/date filters, edit-on-tap, and swipe-to-delete
- Charts for category breakdown and spending trends
- Budget settings per category with total overview
- MMKV persistence across app restarts
- INR formatting throughout the app
- Empty states and basic validation for edge cases

## Install

```bash
npm install
```

```bash
cd ios
pod install
cd ..
```

## Run

```bash
npm run android
```

```bash
npm run ios
```

## Firebase / Notifications

The app includes:

- FCM permission/token/background message hooks via `@react-native-firebase/messaging`
- Local threshold notifications via Notifee when monthly category or total spend crosses `80%` or `100%`

To fully activate remote FCM delivery, add your Firebase project files and finish the native Firebase setup from the official React Native Firebase docs:

- Android: `google-services.json`
- iOS: `GoogleService-Info.plist`

Without those credentials, the app UI and offline features still work, and local budget alerts still remain the intended notification path.

/**
 * @format
 */

import 'react-native-gesture-handler';

import messaging from '@react-native-firebase/messaging';
import {AppRegistry} from 'react-native';

import App from './App';
import {name as appName} from './app.json';
import {handleBackgroundMessage} from './src/notifications/backgroundMessage';

messaging().setBackgroundMessageHandler(handleBackgroundMessage);

AppRegistry.registerComponent(appName, () => App);

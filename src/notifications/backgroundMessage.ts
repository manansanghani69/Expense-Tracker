import {FirebaseMessagingTypes} from '@react-native-firebase/messaging';

import {displayIncomingMessageNotification} from './service';

export async function handleBackgroundMessage(
  remoteMessage: FirebaseMessagingTypes.RemoteMessage,
) {
  await displayIncomingMessageNotification(remoteMessage);
}

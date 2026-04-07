import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const useYearlyReminder = () => {
  useEffect(() => {
    const setupYearlyReminder = async () => {
      // 1. Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        return;
      }

      // 2. Cancel existing yearly reminder to avoid duplicates
      const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
      for (const notification of scheduledNotifications) {
        if (notification.content.data?.type === 'yearly_reminder') {
          await Notifications.cancelScheduledNotificationAsync(notification.identifier);
        }
      }

      // 3. Schedule the new yearly reminder for Jan 1st 09:00 AM
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '新年快樂！準備今年的計畫吧 🎉',
          body: '開啟「提早準備」，讓 APP 幫您將今年的節日與計畫重新加入提醒事項！',
          data: { type: 'yearly_reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.YEARLY,
          month: 0, // January (0-indexed)
          day: 1,   // 1st of the month
          hour: 9,  // 09:00 AM
          minute: 0,
        },
      });
    };

    setupYearlyReminder();
  }, []);
};

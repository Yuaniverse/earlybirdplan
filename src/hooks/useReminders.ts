import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar';


export const useReminders = () => {
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    (async () => {
      if (Platform.OS === 'ios') {
        const { status } = await Calendar.requestRemindersPermissionsAsync();
        setHasPermission(status === 'granted');
      }
    })();
  }, []);

  // Target "提醒事項" or "Reminders"
  const syncEventToReminder = async (
    eventName: string,
    actionDate: string // The time to remind the user
  ): Promise<string | undefined> => {
    if (Platform.OS !== 'ios' || !hasPermission) {
      return undefined;
    }

    try {
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.REMINDER);
      
      // Look for the "Reminders" or "提醒事項" list first, fallback to any available
      let defaultCalendar = calendars.find(
        (cal) => cal.title.toLowerCase() === 'reminders' || cal.title === '提醒事項'
      );
      
      if (!defaultCalendar) {
        // Fallback to the first available reminder calendar
        defaultCalendar = calendars[0];
      }

      if (!defaultCalendar) {
        throw new Error('No Subscribable Reminder List available');
      }

      const reminderId = await Calendar.createReminderAsync(defaultCalendar.id, {
        title: `準備: ${eventName}`,
        dueDate: new Date(actionDate),
      });

      return reminderId;
    } catch (error) {
      console.error('Failed to sync to iOS Reminders:', error);
      return undefined;
    }
  };

  return { hasPermission, syncEventToReminder };
};


import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppEvent } from '../types';

const EVENTS_STORAGE_KEY = '@earlybird_events';
const ONBOARDING_KEY = '@earlybird_onboarding';

export const saveEventsToStorage = async (events: AppEvent[]) => {
  try {
    const jsonValue = JSON.stringify(events);
    await AsyncStorage.setItem(EVENTS_STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving events to storage:', e);
  }
};

export const loadEventsFromStorage = async (): Promise<AppEvent[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(EVENTS_STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error loading events from storage:', e);
    return [];
  }
};

export const checkHasCompletedOnboarding = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === 'true';
  } catch (e) {
    return false;
  }
};

export const setHasCompletedOnboarding = async (value: boolean) => {
  try {
    await AsyncStorage.setItem(ONBOARDING_KEY, value ? 'true' : 'false');
  } catch (e) {
    // ...
  }
};

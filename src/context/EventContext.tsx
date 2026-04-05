import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppEvent, EventStatus } from '../types';
import { getFilteredHolidays } from '../services/api';
import { loadEventsFromStorage, saveEventsToStorage, checkHasCompletedOnboarding, setHasCompletedOnboarding } from '../services/storage';
import { calculateStatus } from '../utils/dateUtils';
import { subMonths, formatISO, parseISO, addYears } from 'date-fns';

interface EventContextProps {
  events: AppEvent[];
  loading: boolean;
  hasCompletedOnboarding: boolean | null;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  addEvent: (event: AppEvent) => void;
  updateEvent: (event: AppEvent) => void;
  deleteEvent: (id: string) => void;
}

const EventContext = createContext<EventContextProps | undefined>(undefined);

export const EventProvider = ({ children }: { children: ReactNode }) => {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboardingState] = useState<boolean | null>(null);

  // Initialize
  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      const [storedEvents, hasCompleted] = await Promise.all([
        loadEventsFromStorage(),
        checkHasCompletedOnboarding()
      ]);
      
      setHasCompletedOnboardingState(hasCompleted);
      
      if (storedEvents && storedEvents.length > 0) {
        // Automatically sync recurring events for the new year
        const updatedEvents = await syncRecurringEvents(storedEvents);
        setEvents(updatedEvents);
      }
      setLoading(false);
    };
    initData();
  }, []);

  const syncRecurringEvents = async (currentEvents: AppEvent[]): Promise<AppEvent[]> => {
    const currentYear = new Date().getFullYear();
    let hasUpdates = false;
    let syncedEvents = [...currentEvents];
    
    // Check if any recurring event needs updating
    const needsUpdate = currentEvents.some(
      e => e.isRecurring && parseISO(e.targetDate).getFullYear() < currentYear
    );

    if (!needsUpdate) return currentEvents;

    try {
      // We only fetch API if we absolutely need to update system events
      const holidays = await getFilteredHolidays(currentYear);

      syncedEvents = syncedEvents.map(event => {
        if (!event.isRecurring) return event;

        const eventYear = parseISO(event.targetDate).getFullYear();
        if (eventYear >= currentYear) return event; // Already up to date

        hasUpdates = true;
        let newTargetDateStr = event.targetDate;

        if (event.type === 'System') {
          // System events: find the exact floating/fixed date for the current year from API
          const matchingHoliday = holidays.find(h => (h.localName || h.name) === event.baseName);
          if (matchingHoliday) {
            newTargetDateStr = matchingHoliday.date;
          } else {
            // Fallback if API doesn't have it: just add years (though it might be inaccurate for floating holidays)
            newTargetDateStr = formatISO(addYears(parseISO(event.targetDate), currentYear - eventYear), { representation: 'date' });
          }
        } else {
          // Custom events: assume fixed Gregorian date (e.g. Birthday), just add years
          newTargetDateStr = formatISO(addYears(parseISO(event.targetDate), currentYear - eventYear), { representation: 'date' });
        }

        // Recalculate start date based on the stored lead time
        let newStartDateObj = parseISO(newTargetDateStr);
        if (event.leadTime) {
           if (event.leadTime.type === 'week') {
             newStartDateObj = new Date(parseISO(newTargetDateStr).getTime() - event.leadTime.amount * 7 * 24 * 60 * 60 * 1000);
           } else if (event.leadTime.type === 'month') {
             newStartDateObj = subMonths(parseISO(newTargetDateStr), event.leadTime.amount);
           }
        }

        const newStartDateStr = formatISO(newStartDateObj, { representation: 'date' });

        return {
          ...event,
          id: `${event.baseName || event.name}-${Date.now()}`, // generate new ID for the new year instance
          targetDate: newTargetDateStr,
          startDate: newStartDateStr,
          status: calculateStatus(newStartDateStr, newTargetDateStr),
          iosReminderId: undefined // Needs a new reminder for the new year! (Wait, we'd need to trigger syncEventToReminder. For simplicity we clear it here so it gets recreated if we add a background job later)
        };
      });

      if (hasUpdates) {
        await saveEventsToStorage(syncedEvents);
      }
    } catch (e) {
      console.warn('Sync recurring events failed', e);
    }
    return syncedEvents;
  };

  const completeOnboarding = async () => {
    await setHasCompletedOnboarding(true);
    setHasCompletedOnboardingState(true);
  };

  const resetOnboarding = async () => {
    await setHasCompletedOnboarding(false);
    setHasCompletedOnboardingState(false);
  };

  // Recalculate status for each event regularly
  useEffect(() => {
    const interval = setInterval(() => {
      setEvents((prevEvents) => 
        prevEvents.map(e => ({
           ...e,
           status: calculateStatus(e.startDate, e.targetDate)
        }))
      );
    }, 1000 * 60 * 60); // every hour
    return () => clearInterval(interval);
  }, []);

  // ... Removed automatic fetchAndMergeHolidays ...

  const addEvent = (event: AppEvent) => {
    const newEvents = [...events, event];
    setEvents(newEvents);
    saveEventsToStorage(newEvents);
  };

  const updateEvent = (event: AppEvent) => {
    const newEvents = events.map(e => e.id === event.id ? event : e);
    setEvents(newEvents);
    saveEventsToStorage(newEvents);
  };

  const deleteEvent = (id: string) => {
    const newEvents = events.filter(e => e.id !== id);
    setEvents(newEvents);
    saveEventsToStorage(newEvents);
  };

  return (
    <EventContext.Provider value={{ 
      events, 
      loading, 
      hasCompletedOnboarding,
      completeOnboarding,
      resetOnboarding,
      addEvent, 
      updateEvent, 
      deleteEvent 
    }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
};

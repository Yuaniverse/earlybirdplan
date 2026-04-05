import { AppEvent } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isWeekend, parseISO, startOfDay, isBefore } from 'date-fns';

const API_CACHE_KEY = '@earlybird_holidays_cache';

const LUNAR_HOLIDAYS_MAP: Record<string, Record<number, string>> = {
  '農曆春節': {
    2025: '2025-01-29', 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-03'
  },
  '端午節': {
    2025: '2025-05-31', 2026: '2026-06-19', 2027: '2027-06-09', 2028: '2028-05-28', 2029: '2029-06-16', 2030: '2030-06-05'
  },
  '中秋節': {
    2025: '2025-10-06', 2026: '2026-09-25', 2027: '2027-09-15', 2028: '2028-10-03', 2029: '2029-09-22', 2030: '2030-09-12'
  }
};

const getMothersDay = (year: number) => {
  const d = new Date(year, 4, 1); // May 1
  const day = d.getDay();
  const firstSundayDate = day === 0 ? 1 : (8 - day);
  const secondSundayDate = firstSundayDate + 7;
  return `${year}-05-${secondSundayDate.toString().padStart(2, '0')}`;
};

export const generateTWHolidays = (year: number): any[] => {
  return [
    { date: `${year}-01-01`, localName: '元旦' },
    { date: LUNAR_HOLIDAYS_MAP['農曆春節'][year] || `${year}-02-15`, localName: '農曆春節' },
    { date: `${year}-02-28`, localName: '228 和平紀念日' },
    { date: `${year}-04-04`, localName: '兒童清明連假' },
    { date: `${year}-05-01`, localName: '勞動節' },
    { date: getMothersDay(year), localName: '母親節' },
    { date: LUNAR_HOLIDAYS_MAP['端午節'][year] || `${year}-06-15`, localName: '端午節' },
    { date: `${year}-08-08`, localName: '父親節' },
    { date: LUNAR_HOLIDAYS_MAP['中秋節'][year] || `${year}-09-15`, localName: '中秋節' },
    { date: `${year}-10-10`, localName: '國慶日' },
    { date: `${year}-10-25`, localName: '台灣光復節' },
    { date: `${year}-12-25`, localName: '行憲紀念日' },
  ].map(h => ({ ...h, name: h.localName, type: 'Public', countryCode: 'TW' }));
};

export const getFilteredHolidays = async (year: number): Promise<any[]> => {
  try {
    // Generate for current year and next year to find upcoming ones
    const currentYearHolidays = generateTWHolidays(year);
    const nextYearHolidays = generateTWHolidays(year + 1);
    const allHolidays = [...currentYearHolidays, ...nextYearHolidays];

    const today = startOfDay(new Date());
    const upcomingHolidays: any[] = [];
    const seenNames = new Set<string>();

    // Sort chronologically just to be safe
    allHolidays.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    for (const h of allHolidays) {
      if (!seenNames.has(h.localName)) {
        const holidayDate = parseISO(h.date);
        // Only include if the date is in the future (or today)
        if (!isBefore(holidayDate, today)) {
          upcomingHolidays.push(h);
          seenNames.add(h.localName);
        }
      }
    }

    return upcomingHolidays;
  } catch (error) {
    console.error('Error in getFilteredHolidays:', error);
    return [];
  }
};

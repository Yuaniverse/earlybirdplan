import { differenceInDays, parseISO, startOfDay, isBefore, isAfter } from 'date-fns';
import { EventStatus } from '../types';

/**
 * Calculate the status based on startDate, targetDate and today.
 */
export const calculateStatus = (startDate: string, targetDate: string): EventStatus => {
  const today = startOfDay(new Date());
  const start = startOfDay(parseISO(startDate));
  const target = startOfDay(parseISO(targetDate));

  if (isBefore(today, start)) {
    return 'Waiting';
  } else if (isAfter(today, target)) {
    return 'Finished';
  } else {
    return 'In Progress';
  }
};

/**
 * Calculate the progress percentage [0, 100] between start date and target date.
 */
export const calculateProgressPercentage = (startDate: string, targetDate: string): number => {
  const today = startOfDay(new Date());
  const start = startOfDay(parseISO(startDate));
  const target = startOfDay(parseISO(targetDate));

  const totalLength = differenceInDays(target, start);
  const elapsed = differenceInDays(today, start);

  if (totalLength <= 0) return 100; // Edge case
  
  if (elapsed <= 0) return 0;
  if (elapsed >= totalLength) return 100;

  return Math.round((elapsed / totalLength) * 100);
};

/**
 * Calculate days left until the target date.
 */
export const calculateDaysLeft = (targetDate: string): number => {
  const today = startOfDay(new Date());
  const target = startOfDay(parseISO(targetDate));
  
  const diff = differenceInDays(target, today);
  return diff > 0 ? diff : 0;
};

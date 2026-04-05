export type EventStatus = 'Waiting' | 'In Progress' | 'Finished';

export type EventType = 'System' | 'Custom';

export interface LeadTime {
  type: 'week' | 'month' | 'custom';
  amount: number;
}

export interface AppEvent {
  id: string;
  name: string;
  baseName?: string; // used to link system recurring events (e.g. "中秋節")
  type: EventType;
  targetDate: string; // ISO format: YYYY-MM-DD
  startDate: string;  // ISO format: YYYY-MM-DD
  status: EventStatus;
  iosReminderId?: string;
  isRecurring?: boolean;
  leadTime?: LeadTime;
}

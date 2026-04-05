import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { AppEvent } from '../types';
import { calculateProgressPercentage, calculateDaysLeft } from '../utils/dateUtils';
import { ProgressBar } from './ProgressBar';

interface EventCardProps {
  event: AppEvent;
  onPress: () => void;
  onDelete?: (id: string) => void;
}

export const EventCard = ({ event, onPress, onDelete }: EventCardProps) => {
  const progress = calculateProgressPercentage(event.startDate, event.targetDate);
  const daysLeft = calculateDaysLeft(event.targetDate);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>{event.name}</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.daysLeft}>
            {daysLeft > 0 ? `倒數 ${daysLeft} 天` : '今天!'}
          </Text>
          {onDelete && (
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => {
                Alert.alert('刪除計畫', '確定要刪除這個計畫嗎？', [
                  { text: '取消', style: 'cancel' },
                  { text: '刪除', style: 'destructive', onPress: () => onDelete(event.id) }
                ]);
              }}
            >
              <Text style={styles.deleteText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      <ProgressBar percentage={progress} />
      <View style={styles.footer}>
        <Text style={styles.typeText}>{event.type === 'System' ? '國定假期' : '個人計畫'}</Text>
        <Text style={styles.dateText}>{event.targetDate}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  daysLeft: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  typeText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  dateText: {
    fontSize: 12,
    color: '#8E8E93',
  },
});

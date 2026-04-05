import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert, ScrollView, Platform, Switch } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useEvents } from '../context/EventContext';
import { useNavigation } from '@react-navigation/native';
import { formatISO, subWeeks, subMonths, format } from 'date-fns';
import { calculateStatus } from '../utils/dateUtils';
import { useReminders } from '../hooks/useReminders';

const LEAD_TIME_OPTIONS = [
  { label: '提早 1 週', value: { type: 'week', amount: 1 } },
  { label: '提早 2 週', value: { type: 'week', amount: 2 } },
  { label: '提早 1 個月', value: { type: 'month', amount: 1 } },
  { label: '提早 3 個月', value: { type: 'month', amount: 3 } },
  { label: '提早半年', value: { type: 'month', amount: 6 } },
  { label: '自訂', value: { type: 'custom', amount: 0 } },
];

export const AddEventScreen = () => {
  const [name, setName] = useState('');
  const [targetDateObj, setTargetDateObj] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [leadTimeIdx, setLeadTimeIdx] = useState(2); // Default 1 month
  const [customLeadTimeStr, setCustomLeadTimeStr] = useState('2');
  const [customLeadTimeType, setCustomLeadTimeType] = useState<'week' | 'month'>('month');
  const [isRecurring, setIsRecurring] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const { addEvent } = useEvents();
  const navigation = useNavigation();
  const { hasPermission, syncEventToReminder } = useReminders();

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selectedDate) setTargetDateObj(selectedDate);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('錯誤', '請輸入計畫名稱');
      return;
    }
    
    // targetDateObj is already a valid Date object

    let leadTime = LEAD_TIME_OPTIONS[leadTimeIdx].value;
    if (leadTime.type === 'custom') {
      const parsedAmount = parseInt(customLeadTimeStr, 10);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        Alert.alert('錯誤', '請輸入正確的自訂時間');
        return;
      }
      leadTime = { type: customLeadTimeType, amount: parsedAmount };
    }

    let startDateObj = leadTime.type === 'week' 
      ? subWeeks(targetDateObj, leadTime.amount)
      : subMonths(targetDateObj, leadTime.amount);
      
    const targetDate = formatISO(targetDateObj, { representation: 'date' });
    const startDate = formatISO(startDateObj, { representation: 'date' });
    const status = calculateStatus(startDate, targetDate);
    
    const baseId = `custom-${Date.now()}`;
    let reminderId: string | undefined;

    setIsSyncing(true);
    if (hasPermission) {
      reminderId = await syncEventToReminder(name, startDate);
    }
    setIsSyncing(false);

    addEvent({
      id: baseId,
      name,
      baseName: name,
      type: 'Custom',
      targetDate,
      startDate,
      status,
      iosReminderId: reminderId,
      isRecurring,
      leadTime: { type: leadTime.type as 'week' | 'month' | 'custom', amount: leadTime.amount }
    });

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>取消</Text>
          </TouchableOpacity>
          <Text style={styles.title}>新增計畫</Text>
          <TouchableOpacity onPress={handleSave} disabled={isSyncing}>
            <Text style={[styles.saveText, isSyncing && { color: '#8E8E93' }]}>
              {isSyncing ? '儲存中...' : '儲存'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>計畫名稱</Text>
          <TextInput
            style={styles.input}
            placeholder="例如：交往紀念日"
            value={name}
            onChangeText={setName}
            placeholderTextColor="#C7C7CC"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>目標日期</Text>
          {Platform.OS === 'android' && (
            <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
              <Text style={{color: '#000', fontSize: 17}}>{format(targetDateObj, 'yyyy-MM-dd')}</Text>
            </TouchableOpacity>
          )}
          {(showDatePicker || Platform.OS === 'ios') && (
            <DateTimePicker 
              value={targetDateObj}
              mode="date"
              display="default"
              onChange={onDateChange}
              style={Platform.OS === 'ios' ? { alignSelf: 'flex-start' } : {}}
            />
          )}
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>提前準備時間</Text>
          <View style={styles.chipsContainer}>
            {LEAD_TIME_OPTIONS.map((opt, idx) => (
              <TouchableOpacity 
                key={idx} 
                style={[styles.chip, leadTimeIdx === idx && styles.chipActive]}
                onPress={() => setLeadTimeIdx(idx)}
              >
                <Text style={[styles.chipText, leadTimeIdx === idx && styles.chipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {LEAD_TIME_OPTIONS[leadTimeIdx].value.type === 'custom' && (
            <View style={styles.customLeadTimeContainer}>
              <TextInput
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                keyboardType="numeric"
                value={customLeadTimeStr}
                onChangeText={setCustomLeadTimeStr}
              />
              <TouchableOpacity 
                style={[styles.customTypeButton, customLeadTimeType === 'week' && styles.customTypeActive]}
                onPress={() => setCustomLeadTimeType('week')}
              >
                <Text style={[styles.customTypeText, customLeadTimeType === 'week' && styles.customTypeTextActive]}>週</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.customTypeButton, customLeadTimeType === 'month' && styles.customTypeActive]}
                onPress={() => setCustomLeadTimeType('month')}
              >
                <Text style={[styles.customTypeText, customLeadTimeType === 'month' && styles.customTypeTextActive]}>月</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={[styles.switchRow, { marginTop: 24 }]}>
            <Text style={styles.label}>每年依此規則套用</Text>
            <Switch value={isRecurring} onValueChange={setIsRecurring} />
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            儲存後，計畫會建立在您的儀表板上。
            {hasPermission ? '\n並會在指定時間同步至 iOS 提醒事項通知您。' : ''}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 8,
  },
  cancelText: {
    color: '#007AFF',
    fontSize: 17,
  },
  saveText: {
    color: '#007AFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    fontSize: 17,
    color: '#000',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  chip: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    margin: 4,
  },
  chipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  chipText: {
    color: '#1C1C1E',
    fontSize: 15,
  },
  chipTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  infoBox: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#E5E5EA',
    borderRadius: 10,
  },
  infoText: {
    color: '#8E8E93',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customLeadTimeContainer: {
    flexDirection: 'row',
    marginTop: 12,
    alignItems: 'center',
  },
  customTypeButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    backgroundColor: '#FFF',
    marginLeft: 8,
  },
  customTypeActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  customTypeText: {
    color: '#1C1C1E',
    fontSize: 15,
  },
  customTypeTextActive: {
    color: '#FFF',
    fontWeight: '600',
  }
});

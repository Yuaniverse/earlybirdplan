import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ActivityIndicator, Switch, TextInput, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, ScrollView } from 'react-native';
import { useEvents } from '../context/EventContext';
import { getFilteredHolidays } from '../services/api';
import { subMonths, subWeeks, formatISO, parseISO } from 'date-fns';
import { calculateStatus } from '../utils/dateUtils';
import { useReminders } from '../hooks/useReminders';

export const OnboardingScreen = () => {
  const { completeOnboarding, addEvent } = useEvents();
  const { hasPermission, syncEventToReminder } = useReminders();
  
  const [holidays, setHolidays] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Form states for current holiday
  const [wantsToPlan, setWantsToPlan] = useState(false);
  const [leadTimeAmount, setLeadTimeAmount] = useState(1);
  const [leadTimeType, setLeadTimeType] = useState<'week' | 'month' | 'custom'>('month');
  const [customLeadTimeStr, setCustomLeadTimeStr] = useState('2');
  const [customLeadTimeType, setCustomLeadTimeType] = useState<'week' | 'month'>('month');
  const [isRecurring, setIsRecurring] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const fetchHolidays = async () => {
      const year = new Date().getFullYear();
      const data = await getFilteredHolidays(year);
      setHolidays(data);
      setLoading(false);
    };
    fetchHolidays();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>準備節日資料中...</Text>
      </View>
    );
  }

  if (currentIndex >= holidays.length) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.title}>系統節日全數設定完成！</Text>
          <Text style={styles.subtitle}>即將進入「早鳥計畫」儀表板</Text>
          <TouchableOpacity 
            style={[styles.button, { marginTop: 30 }]} 
            onPress={completeOnboarding}
          >
            <Text style={styles.buttonText}>開始使用</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const currentHoliday = holidays[currentIndex];

  const handleNext = async () => {
    if (wantsToPlan) {
      setIsSyncing(true);
      const targetDateObj = parseISO(currentHoliday.date);
      
      let finalAmount = leadTimeAmount;
      let finalType = leadTimeType;
      if (leadTimeType === 'custom') {
         finalType = customLeadTimeType;
         finalAmount = parseInt(customLeadTimeStr, 10) || 1;
      }

      const startDateObj = finalType === 'week' 
        ? subWeeks(targetDateObj, finalAmount)
        : subMonths(targetDateObj, finalAmount);

      const startDateStr = formatISO(startDateObj, { representation: 'date' });
      const targetDateStr = currentHoliday.date;
      const status = calculateStatus(startDateStr, targetDateStr);
      
      const eventName = currentHoliday.localName || currentHoliday.name;
      
      let reminderId;
      if (hasPermission) {
        reminderId = await syncEventToReminder(eventName, startDateStr);
      }

      const id = `sys-${targetDateObj.getFullYear()}-${targetDateStr}-${currentIndex}`;

      addEvent({
        id,
        name: eventName,
        baseName: eventName,
        type: 'System',
        targetDate: targetDateStr,
        startDate: startDateStr,
        status,
        iosReminderId: reminderId,
        isRecurring,
        leadTime: { type: finalType as 'week'|'month', amount: finalAmount }
      });
      setIsSyncing(false);
    }

    // Reset and go next
    setWantsToPlan(false);
    setLeadTimeAmount(1);
    setLeadTimeType('month');
    setIsRecurring(true);
    setCurrentIndex(prev => prev + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.progressText}>
              節日設定 {currentIndex + 1} / {holidays.length}
            </Text>
            
            <View style={styles.card}>
              <Text style={styles.holidayName}>
                {currentHoliday.localName || currentHoliday.name}
              </Text>
              <Text style={styles.holidayDate}>{currentHoliday.date}</Text>

              {!wantsToPlan ? (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.skipButton} onPress={() => handleNext()}>
                    <Text style={styles.skipText}>略過</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.planButton} onPress={() => setWantsToPlan(true)}>
                    <Text style={styles.planText}>加入規劃</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.planningForm}>
                  <Text style={styles.label}>您希望提早多久準備？</Text>
                  <View style={styles.chipRow}>
                    <TouchableOpacity 
                      style={[styles.chip, leadTimeType === 'week' && leadTimeAmount === 2 && styles.chipActive]}
                      onPress={() => { setLeadTimeType('week'); setLeadTimeAmount(2); }}
                    >
                      <Text style={[styles.chipText, leadTimeType === 'week' && leadTimeAmount === 2 && styles.chipTextActive]}>2週</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.chip, leadTimeType === 'month' && leadTimeAmount === 1 && styles.chipActive]}
                      onPress={() => { setLeadTimeType('month'); setLeadTimeAmount(1); }}
                    >
                      <Text style={[styles.chipText, leadTimeType === 'month' && leadTimeAmount === 1 && styles.chipTextActive]}>1個月</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.chip, leadTimeType === 'month' && leadTimeAmount === 6 && styles.chipActive]}
                      onPress={() => { setLeadTimeType('month'); setLeadTimeAmount(6); }}
                    >
                      <Text style={[styles.chipText, leadTimeType === 'month' && leadTimeAmount === 6 && styles.chipTextActive]}>半年</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.chip, leadTimeType === 'custom' && styles.chipActive]}
                      onPress={() => { setLeadTimeType('custom'); }}
                    >
                      <Text style={[styles.chipText, leadTimeType === 'custom' && styles.chipTextActive]}>自訂</Text>
                    </TouchableOpacity>
                  </View>

                  {leadTimeType === 'custom' && (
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

                  <View style={styles.switchRow}>
                    <Text style={styles.label}>每年依此規則套用</Text>
                    <Switch value={isRecurring} onValueChange={setIsRecurring} />
                  </View>

                  <TouchableOpacity style={styles.nextButton} onPress={handleNext} disabled={isSyncing}>
                    <Text style={styles.nextText}>{isSyncing ? '處理中...' : '確認並下一項'}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    color: '#8E8E93',
  },
  scrollContent: {
    padding: 20,
    flexGrow: 1,
    justifyContent: 'center',
  },
  progressText: {
    textAlign: 'center',
    color: '#8E8E93',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 4,
  },
  holidayName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1C1C1E',
    textAlign: 'center',
  },
  holidayDate: {
    fontSize: 16,
    color: '#007AFF',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 30,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  skipButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#E5E5EA',
    borderRadius: 10,
    marginRight: 8,
    alignItems: 'center',
  },
  skipText: {
    color: '#1C1C1E',
    fontSize: 16,
    fontWeight: '600',
  },
  planButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    marginLeft: 8,
    alignItems: 'center',
  },
  planText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  planningForm: {
    marginTop: 10,
  },
  label: {
    fontSize: 16,
    color: '#1C1C1E',
    marginBottom: 10,
    fontWeight: '500',
  },
  chipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  chipText: {
    color: '#1C1C1E',
  },
  chipTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  nextButton: {
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  nextText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 20,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    color: '#1C1C1E',
  },
  customLeadTimeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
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

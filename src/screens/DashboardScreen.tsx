import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, SafeAreaView } from 'react-native';
import { useEvents } from '../context/EventContext';
import { EventCard } from '../components/EventCard';
import { useNavigation } from '@react-navigation/native';

export const DashboardScreen = () => {
  const { events, loading, deleteEvent, resetOnboarding } = useEvents();
  const navigation = useNavigation<any>();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>同步節日資料中...</Text>
      </View>
    );
  }

  const inProgressEvents = events.filter(e => e.status === 'In Progress').sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());
  const waitingEvents = events.filter(e => e.status === 'Waiting').sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());

  const renderSectionHeader = (title: string) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.screenTitle}>早鳥計畫</Text>
          <TouchableOpacity onPress={resetOnboarding}>
            <Text style={styles.resetText}>重新啟動引導流程</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AddEvent')}>
          <Text style={styles.addButtonText}>＋ 新增</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={[...inProgressEvents, ...waitingEvents]}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <EventCard 
            event={item} 
            onPress={() => { /* Navigate to Details if needed, or edit */ }} 
            onDelete={deleteEvent}
          />
        )}
        ListHeaderComponent={() => (
          <View>
            {inProgressEvents.length > 0 && (
              <>
                {renderSectionHeader('進行中 (需馬上行動)')}
                {inProgressEvents.length === 0 && <Text style={styles.emptyText}>目前沒有進行中的計畫</Text>}
              </>
            )}
          </View>
        )}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7', // Apple standard background
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#8E8E93',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
  },
  resetText: {
    color: '#8E8E93',
    fontSize: 12,
    marginTop: 4,
    textDecorationLine: 'underline',
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
  sectionHeader: {
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 40,
    paddingHorizontal: 16,
  },
  emptyText: {
    color: '#8E8E93',
    marginBottom: 16,
  }
});

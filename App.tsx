import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EventProvider, useEvents } from './src/context/EventContext';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { AddEventScreen } from './src/screens/AddEventScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { StatusBar } from 'expo-status-bar';

const Stack = createNativeStackNavigator();

const RootNavigator = () => {
  const { hasCompletedOnboarding, loading } = useEvents();

  if (loading || hasCompletedOnboarding === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator 
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F2F2F7' }
        }}
      >
        {hasCompletedOnboarding ? (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen 
              name="AddEvent" 
              component={AddEventScreen} 
              options={{ presentation: 'modal' }}
            />
          </>
        ) : (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

import { useYearlyReminder } from './src/hooks/useYearlyReminder';

export default function App() {
  useYearlyReminder();

  return (
    <EventProvider>
      <RootNavigator />
    </EventProvider>
  );
}

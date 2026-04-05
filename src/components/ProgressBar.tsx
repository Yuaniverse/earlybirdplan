import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';

interface ProgressBarProps {
  percentage: number;
}

export const ProgressBar = ({ percentage }: ProgressBarProps) => {
  // Ensure percentage is between 0 and 100
  const clamped = Math.max(0, Math.min(100, percentage));

  return (
    <View style={styles.container}>
      <View style={[styles.fill, { width: `${clamped}%` }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 8,
    backgroundColor: '#E5E5EA', // Apple light gray
    borderRadius: 4,
    overflow: 'hidden',
    width: '100%',
    marginVertical: 8,
  },
  fill: {
    height: '100%',
    backgroundColor: '#007AFF', // Apple blue
    borderRadius: 4,
  },
});

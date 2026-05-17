import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../constants/colors';

const CURRENT_SESSION_KEY = 'drovik_current_session';

export default function ResumeWorkoutBar() {
  const navigation = useNavigation();
  const [hasActiveSession, setHasActiveSession] = useState(false);

  useEffect(() => {
    const check = async () => {
      const session = await AsyncStorage.getItem(CURRENT_SESSION_KEY);
      setHasActiveSession(!!session);
    };
    check();
    const interval = setInterval(check, 3000);
    return () => clearInterval(interval);
  }, []);

  if (!hasActiveSession) return null;

  return (
    <TouchableOpacity
      style={styles.bar}
      onPress={() => navigation.navigate('WorkoutLogger')}
    >
      <Text style={styles.dot}>●</Text>
      <Text style={styles.label}>Resume Workout</Text>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  dot: { color: '#fff', fontSize: 10 },
  label: { color: '#fff', fontSize: 15, fontWeight: '700', flex: 1, marginLeft: 10 },
  arrow: { color: '#fff', fontSize: 22, fontWeight: '300' },
});

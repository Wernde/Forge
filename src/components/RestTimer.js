import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { colors } from '../constants/colors';

export default function RestTimer({ active, duration, onComplete, onSkip }) {
  const [remaining, setRemaining] = useState(duration);
  const startTimeRef = useRef(null);
  const intervalRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (active) {
      startTimeRef.current = Date.now();
      setRemaining(duration);
      startPulse();

      intervalRef.current = setInterval(() => {
        // Time-based so it survives screen locks
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        const left = duration - elapsed;
        if (left <= 0) {
          clearInterval(intervalRef.current);
          setRemaining(0);
          onComplete?.();
        } else {
          setRemaining(left);
        }
      }, 500);
    } else {
      clearInterval(intervalRef.current);
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }

    return () => clearInterval(intervalRef.current);
  }, [active, duration]);

  function startPulse() {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.03, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }

  if (!active) return <View style={styles.inactiveBar} />;

  const progress = remaining / duration;

  return (
    <Animated.View style={[styles.timerBar, { transform: [{ scale: pulseAnim }] }]}>
      <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      <View style={styles.timerContent}>
        <Text style={styles.timerLabel}>REST</Text>
        <Text style={styles.timerCount}>
          {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
        </Text>
        <TouchableOpacity onPress={onSkip}>
          <Text style={styles.skipBtn}>Skip</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  inactiveBar: {
    height: 3,
    backgroundColor: colors.border,
    marginHorizontal: 16,
    borderRadius: 2,
  },
  timerBar: {
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.restTimer,
    height: 72,
    justifyContent: 'center',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: `${colors.restTimer}22`,
    borderRadius: 14,
  },
  timerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  timerLabel: {
    color: colors.restTimer,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  timerCount: {
    color: colors.restTimer,
    fontSize: 34,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  skipBtn: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
});

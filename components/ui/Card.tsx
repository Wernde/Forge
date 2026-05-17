import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'surface';
}

export function Card({ children, style, variant = 'default' }: Props) {
  return (
    <View style={[styles.card, variant === 'surface' && styles.surface, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
  },
  surface: {
    backgroundColor: Colors.surface,
  },
});

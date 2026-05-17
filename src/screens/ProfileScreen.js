import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, Switch,
  StyleSheet, SafeAreaView, ScrollView, Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { getRecentSessions, getAllPRs } from '../db/queries';

const UNIT_KEY = 'drovik_unit';

export default function ProfileScreen() {
  const [totalSessions, setTotalSessions] = useState(0);
  const [totalPRs, setTotalPRs] = useState(0);
  const [useKg, setUseKg] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadStats();
      loadPrefs();
    }, [])
  );

  async function loadStats() {
    const sessions = await getRecentSessions(1000);
    setTotalSessions(sessions.length);
    const prs = await getAllPRs();
    setTotalPRs(prs.length);
  }

  async function loadPrefs() {
    const unit = await AsyncStorage.getItem(UNIT_KEY);
    setUseKg(unit !== 'lbs');
  }

  async function toggleUnit(value) {
    setUseKg(value);
    await AsyncStorage.setItem(UNIT_KEY, value ? 'kg' : 'lbs');
  }

  function handleResetData() {
    Alert.alert(
      'Reset All Data',
      'This will permanently delete all sessions, sets, and records. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            const { getDatabase } = require('../db/database');
            const db = getDatabase();
            await db.execAsync(`
              DELETE FROM logged_sets;
              DELETE FROM personal_records;
              DELETE FROM sessions;
            `);
            await AsyncStorage.removeItem('drovik_current_session');
            loadStats();
          }
        }
      ]
    );
  }

  function Row({ icon, label, children, danger }) {
    return (
      <View style={[styles.row, danger && styles.rowDanger]}>
        <Ionicons name={icon} size={20} color={danger ? colors.destructive : colors.textSecondary} style={styles.rowIcon} />
        <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
        {children}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Profile</Text>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalSessions}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalPRs}</Text>
            <Text style={styles.statLabel}>PRs Set</Text>
          </View>
        </View>

        {/* Preferences */}
        <Text style={styles.sectionLabel}>PREFERENCES</Text>
        <View style={styles.group}>
          <Row icon="barbell-outline" label="Use Kilograms">
            <Switch
              value={useKg}
              onValueChange={toggleUnit}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor="#fff"
            />
          </Row>
        </View>

        {/* Danger zone */}
        <Text style={[styles.sectionLabel, { marginTop: 24 }]}>DATA</Text>
        <View style={styles.group}>
          <TouchableOpacity onPress={handleResetData}>
            <Row icon="trash-outline" label="Reset All Data" danger />
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>Drovik v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { color: colors.textPrimary, fontSize: 28, fontWeight: '700', marginBottom: 20 },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
  },
  statValue: { color: colors.textPrimary, fontSize: 28, fontWeight: '700' },
  statLabel: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },

  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 10,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowDanger: {},
  rowIcon: { marginRight: 12 },
  rowLabel: { color: colors.textPrimary, fontSize: 16, flex: 1 },
  rowLabelDanger: { color: colors.destructive },

  version: { color: colors.offline, fontSize: 13, textAlign: 'center', marginTop: 32 },
});

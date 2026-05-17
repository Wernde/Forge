import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../constants/colors';
import { getLastSessionSets } from '../db/queries';

export default function SetRow({
  setNumber, set, exerciseId, sessionId, onLog, onChange
}) {
  const [prevSet, setPrevSet] = useState(null);

  useEffect(() => {
    loadPrevSet();
  }, [exerciseId]);

  async function loadPrevSet() {
    const prev = await getLastSessionSets(exerciseId, sessionId);
    if (prev && prev[setNumber - 1]) setPrevSet(prev[setNumber - 1]);
  }

  return (
    <View style={[styles.row, set.logged && styles.rowLogged]}>
      <Text style={[styles.setNum, { width: 36 }]}>{setNumber}</Text>

      <Text style={[styles.prev, { flex: 1 }]}>
        {prevSet ? `${prevSet.weight_kg} × ${prevSet.reps}` : '—'}
      </Text>

      <TextInput
        style={[styles.input, { width: 80 }]}
        value={set.weight}
        onChangeText={v => onChange('weight', v)}
        keyboardType="decimal-pad"
        placeholder={prevSet ? String(prevSet.weight_kg) : '0'}
        placeholderTextColor={colors.textSecondary}
        returnKeyType="next"
        editable={!set.logged}
      />

      <TextInput
        style={[styles.input, { width: 64 }]}
        value={String(set.reps)}
        onChangeText={v => onChange('reps', v)}
        keyboardType="number-pad"
        placeholder={prevSet ? String(prevSet.reps) : '0'}
        placeholderTextColor={colors.textSecondary}
        returnKeyType="done"
        editable={!set.logged}
      />

      <TouchableOpacity
        style={[styles.checkBtn, set.logged && styles.checkBtnLogged]}
        onPress={onLog}
        disabled={set.logged}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.checkMark}>{set.logged ? '✓' : '○'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLogged: { opacity: 0.6 },
  setNum: { color: colors.textSecondary, fontSize: 15, fontVariant: ['tabular-nums'] },
  prev: { color: colors.offline, fontSize: 14, fontVariant: ['tabular-nums'] },
  input: {
    backgroundColor: colors.background,
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '600',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  checkBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  checkBtnLogged: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkMark: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
});

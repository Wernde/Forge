import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, SafeAreaView, TextInput, Alert
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import {
  getTemplateWithExercises,
  updateTemplate,
  addExerciseToTemplate,
} from '../db/queries';
import { getDatabase } from '../db/database';

export default function TemplateEditorScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { templateId } = route.params;

  const [template, setTemplate] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  async function loadTemplate() {
    const data = await getTemplateWithExercises(templateId);
    setTemplate(data);
    setName(data.name || '');
    setDescription(data.description || '');
    setExercises(data.exercises || []);
  }

  async function handleSaveName() {
    if (!name.trim()) return;
    await updateTemplate(templateId, { name: name.trim(), description: description.trim() || null });
  }

  async function handleRemoveExercise(templateExerciseId) {
    const db = getDatabase();
    await db.runAsync('DELETE FROM template_exercises WHERE id = ?', [templateExerciseId]);
    loadTemplate();
  }

  function handleAddExercise() {
    navigation.navigate('ExerciseLibrary', {
      pickerMode: true,
      onSelect: async (exercise) => {
        await addExerciseToTemplate(templateId, exercise.id, exercises.length);
        loadTemplate();
      },
    });
  }

  async function handleMoveUp(index) {
    if (index === 0) return;
    const db = getDatabase();
    const a = exercises[index];
    const b = exercises[index - 1];
    await db.runAsync('UPDATE template_exercises SET position = ? WHERE id = ?', [b.position, a.id]);
    await db.runAsync('UPDATE template_exercises SET position = ? WHERE id = ?', [a.position, b.id]);
    loadTemplate();
  }

  function renderExercise({ item, index }) {
    return (
      <View style={styles.exRow}>
        <View style={styles.exLeft}>
          <TouchableOpacity onPress={() => handleMoveUp(index)} style={styles.moveBtn}>
            <Ionicons name="chevron-up" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          <View style={styles.exInfo}>
            <Text style={styles.exName}>{item.name}</Text>
            <Text style={styles.exMeta}>{item.primary_muscle} · {item.target_sets} sets</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => Alert.alert(
            'Remove Exercise',
            `Remove ${item.name} from this template?`,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Remove', style: 'destructive', onPress: () => handleRemoveExercise(item.id) }
            ]
          )}
        >
          <Ionicons name="trash-outline" size={20} color={colors.destructive} />
        </TouchableOpacity>
      </View>
    );
  }

  if (!template) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { handleSaveName(); navigation.goBack(); }}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Template</Text>
        <TouchableOpacity onPress={handleSaveName}>
          <Text style={styles.saveBtn}>Save</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.nameInput}
          value={name}
          onChangeText={setName}
          onBlur={handleSaveName}
          placeholder="Template name"
          placeholderTextColor={colors.textSecondary}
        />
        <TextInput
          style={styles.descInput}
          value={description}
          onChangeText={setDescription}
          onBlur={handleSaveName}
          placeholder="Description (optional)"
          placeholderTextColor={colors.textSecondary}
          multiline
        />
      </View>

      <FlatList
        data={exercises}
        keyExtractor={item => item.id}
        renderItem={renderExercise}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          <TouchableOpacity style={styles.addExBtn} onPress={handleAddExercise}>
            <Ionicons name="add-circle-outline" size={20} color={colors.accent} />
            <Text style={styles.addExText}>Add Exercise</Text>
          </TouchableOpacity>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { color: colors.textPrimary, fontSize: 17, fontWeight: '700' },
  saveBtn: { color: colors.accent, fontSize: 16, fontWeight: '600' },
  form: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  nameInput: {
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '600',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
  },
  descInput: {
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    fontSize: 15,
    borderRadius: 10,
    padding: 14,
    minHeight: 60,
  },
  list: { padding: 16, paddingBottom: 40 },
  exRow: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  exLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 },
  moveBtn: { marginRight: 12, padding: 4 },
  exInfo: { flex: 1 },
  exName: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  exMeta: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  addExBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    marginTop: 4,
  },
  addExText: { color: colors.accent, fontSize: 16, fontWeight: '600', marginLeft: 8 },
});

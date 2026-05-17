import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, SafeAreaView, Alert
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { getAllTemplates, createTemplate, deleteTemplate } from '../db/queries';

export default function WorkoutsScreen() {
  const navigation = useNavigation();
  const [templates, setTemplates] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadTemplates();
    }, [])
  );

  async function loadTemplates() {
    const data = await getAllTemplates();
    setTemplates(data);
  }

  async function handleCreate() {
    Alert.prompt(
      'New Template',
      'Enter a name for your workout template:',
      async (name) => {
        if (!name?.trim()) return;
        const id = await createTemplate(name.trim());
        navigation.navigate('TemplateEditor', { templateId: id });
        loadTemplates();
      },
      'plain-text',
      '',
      'default'
    );
  }

  async function handleDelete(templateId, templateName) {
    Alert.alert(
      'Delete Template',
      `Delete "${templateName}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTemplate(templateId);
            loadTemplates();
          }
        }
      ]
    );
  }

  function renderTemplate({ item }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('WorkoutLogger', { templateId: item.id })}
        onLongPress={() => handleDelete(item.id, item.name)}
      >
        <View style={styles.cardLeft}>
          <Text style={styles.templateName}>{item.name}</Text>
          {item.description ? (
            <Text style={styles.templateDesc} numberOfLines={1}>{item.description}</Text>
          ) : null}
          {item.last_used_at && (
            <Text style={styles.lastUsed}>
              Last used {new Date(item.last_used_at).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short'
              })}
            </Text>
          )}
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => navigation.navigate('TemplateEditor', { templateId: item.id })}
          >
            <Ionicons name="pencil-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={{ marginLeft: 12 }} />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Workouts</Text>
        <TouchableOpacity onPress={handleCreate} style={styles.createBtn}>
          <Ionicons name="add" size={24} color={colors.accent} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={templates}
        keyExtractor={item => item.id}
        renderItem={renderTemplate}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No templates yet.</Text>
            <Text style={styles.emptySubtext}>Tap + to create your first workout.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: { color: colors.textPrimary, fontSize: 28, fontWeight: '700' },
  createBtn: { padding: 4 },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLeft: { flex: 1, marginRight: 12 },
  templateName: { color: colors.textPrimary, fontSize: 17, fontWeight: '700' },
  templateDesc: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  lastUsed: { color: colors.offline, fontSize: 12, marginTop: 4 },
  cardActions: { flexDirection: 'row', alignItems: 'center' },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: colors.textPrimary, fontSize: 17, fontWeight: '600' },
  emptySubtext: { color: colors.textSecondary, fontSize: 14, marginTop: 6 },
});

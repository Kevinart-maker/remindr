import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '@/theme/colors';
import { useTasksByType } from '@/hooks/useTasks';
import type { TaskType } from '@/types/task';

const TABS: { type: TaskType; label: string }[] = [
  { type: 'daily', label: 'Daily' },
  { type: 'weekly', label: 'Weekly' },
  { type: 'monthly', label: 'Monthly' },
];

export default function TasksScreen() {
  const [activeTab, setActiveTab] = useState<TaskType>('daily');
  const { tasks, addTask, toggleTask } = useTasksByType(activeTab);

  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const submitDraft = async () => {
    if (draft.trim()) {
      await addTask(draft);
      setDraft('');
    }
    setAdding(false);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>All Tasks</Text>

        <View style={styles.segmentedControl}>
          {TABS.map((tab) => {
            const active = tab.type === activeTab;
            return (
              <TouchableOpacity
                key={tab.type}
                style={[styles.segment, active && styles.segmentActive]}
                onPress={() => {
                  setActiveTab(tab.type);
                  setAdding(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.list}>
          {tasks.length === 0 && !adding && (
            <Text style={styles.emptyText}>Nothing here yet — tap + to add one</Text>
          )}
          {tasks.map((task) => (
            <TouchableOpacity
              key={task.id}
              style={styles.row}
              onPress={() => toggleTask(task.id, task.done)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={task.done ? 'checkbox' : 'square-outline'}
                size={14}
                color={task.done ? colors.accent : colors.textMuted}
              />
              <Text
                style={[
                  styles.rowText,
                  task.done && { textDecorationLine: 'line-through', color: colors.textMuted },
                ]}
                numberOfLines={1}
              >
                {task.title}
              </Text>
              <Text style={styles.rowBadge}>{TABS.find((t) => t.type === task.type)?.label}</Text>
            </TouchableOpacity>
          ))}

          {adding && (
            <View style={styles.row}>
              <Ionicons name="square-outline" size={14} color={colors.textMuted} />
              <TextInput
                autoFocus
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={submitDraft}
                onBlur={submitDraft}
                placeholder="New task"
                style={styles.rowInput}
                placeholderTextColor={colors.textMuted}
              />
            </View>
          )}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setAdding(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={26} color={colors.navIcon} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, marginTop: 56 },
  content: { paddingHorizontal: 15, paddingTop: 21, paddingBottom: 140, gap: 32 },
  title: { fontFamily: fonts.serif, fontSize: 48, color: colors.text, letterSpacing: -1.92 },
  segmentedControl: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: colors.panel,
    borderRadius: 999,
    padding: 4,
    gap: 4,
  },
  segment: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  segmentActive: { backgroundColor: colors.accent },
  segmentText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  segmentTextActive: { color: '#ffffff' },
  list: { gap: 12 },
  emptyText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 32,
    backgroundColor: colors.panel,
  },
  rowText: { flex: 1, fontFamily: fonts.sans, fontSize: 16, color: colors.text, letterSpacing: -1 },
  rowInput: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
    letterSpacing: -1,
    padding: 0,
  },
  rowBadge: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: 'rgba(0,0,0,0.5)',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 110,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.accentRing,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

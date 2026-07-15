import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import * as Linking from 'expo-linking';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, heatmapSteps } from '@/theme/colors';
import { useDailyTasks, useWeekCompletion, useMonthCompletion } from '@/hooks/useTasks';
import { todayLocalISO } from '@/lib/date';
import DayInsightModal from '@/components/DayInsightModal';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HomeScreen() {
  const { tasks, addTask, toggleTask } = useDailyTasks();
  const { ratios: weekRatios, dates: weekDates } = useWeekCompletion();
  const { ratios: monthRatios, dates: monthDates, streak } = useMonthCompletion();

  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Opened from the "+" button on the home screen widget: jump straight into add mode.
  useEffect(() => {
    const openIfAddTask = (url: string | null) => {
      if (url && url.includes('add-task')) setAdding(true);
    };
    Linking.getInitialURL().then(openIfAddTask);
    const sub = Linking.addEventListener('url', (e) => openIfAddTask(e.url));
    return () => sub.remove();
  }, []);

  const todayIndex = (new Date().getDay() + 6) % 7; // Monday = 0
  const today = todayLocalISO();

  const dailyProgress = useMemo(() => {
    if (tasks.length === 0) return 0;
    return tasks.filter((t) => t.done).length / tasks.length;
  }, [tasks]);

  const monthWeeks = useMemo(() => {
    const weeks: number[][] = [];
    for (let i = 0; i < monthRatios.length; i += 7) {
      weeks.push(monthRatios.slice(i, i + 7));
    }
    return weeks;
  }, [monthRatios]);

  const heatColor = (ratio: number) => {
    if (ratio <= 0) return colors.panel;
    const step = Math.min(heatmapSteps.length - 1, Math.ceil(ratio * heatmapSteps.length) - 1);
    const alpha = heatmapSteps[step];
    return `rgba(38,114,249,${alpha})`;
  };

  const submitDraft = async () => {
    if (draft.trim()) {
      await addTask(draft);
      setDraft('');
    }
    setAdding(false);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>Daily Tasks</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: Math.max(8, dailyProgress * 60) }]} />
        </View>
      </View>

      {/* Daily card */}
      <View style={styles.dailyCard}>
        <View style={styles.taskList}>
          {tasks.length === 0 && (
            <Text style={styles.emptyText}>Nothing yet — add your first task</Text>
          )}
          {tasks.map((task) => (
            <TouchableOpacity
              key={task.id}
              style={styles.taskRow}
              onPress={() => toggleTask(task.id, task.done)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={task.done ? 'checkbox' : 'square-outline'}
                size={16}
                color={task.done ? colors.accent : colors.textMuted}
              />
              <Text
                style={[
                  styles.taskText,
                  task.done && { textDecorationLine: 'line-through', color: colors.textMuted },
                ]}
              >
                {task.title}
              </Text>
            </TouchableOpacity>
          ))}

          {adding && (
            <TextInput
              autoFocus
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={submitDraft}
              onBlur={submitDraft}
              placeholder="New task"
              style={styles.taskInput}
              placeholderTextColor={colors.textMuted}
            />
          )}
        </View>

        <View style={styles.addRow}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setAdding(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={26} color={colors.navIcon} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Weekly card */}
      <View style={styles.sectionGap}>
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.weekRow}>
          {DAY_LABELS.map((label, i) => {
            const ratio = weekRatios[i] ?? 0;
            const isToday = i === todayIndex;
            const date = weekDates[i];
            return (
              <TouchableOpacity
                key={i}
                style={styles.dayCol}
                activeOpacity={0.6}
                disabled={!date}
                onPress={() => date && setSelectedDate(date)}
              >
                <Text style={styles.dayLabel}>{label}</Text>
                <View
                  style={[
                    styles.dayCircle,
                    ratio >= 1 && { backgroundColor: colors.accent },
                    isToday &&
                      ratio < 1 && {
                        borderWidth: 1.5,
                        borderColor: colors.accentRing,
                        backgroundColor: colors.background,
                      },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Monthly card */}
      <View style={styles.sectionGap}>
        <Text style={styles.sectionTitle}>This Month</Text>
        <View style={styles.heatmapCard}>
          {monthWeeks.map((week, wi) => (
            <View key={wi} style={styles.heatmapRow}>
              {week.map((ratio, di) => {
                const flatIndex = wi * 7 + di;
                const date = monthDates[flatIndex];
                const isToday = date === today;
                return (
                  <TouchableOpacity
                    key={di}
                    activeOpacity={0.6}
                    disabled={!date}
                    onPress={() => date && setSelectedDate(date)}
                    style={[
                      styles.heatCell,
                      { backgroundColor: heatColor(ratio) },
                      isToday && styles.heatCellToday,
                    ]}
                  />
                );
              })}
            </View>
          ))}
        </View>
        <Text style={styles.streakText}>{streak} day streak</Text>
      </View>

      <DayInsightModal dateISO={selectedDate} onClose={() => setSelectedDate(null)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, marginTop: 56, },
  content: { paddingHorizontal: 15, paddingTop: 21, paddingBottom: 120, gap: 32 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.serif, fontSize: 44, color: colors.text, letterSpacing: -1.5 },
  progressTrack: {
    width: 60,
    height: 13,
    borderRadius: 8,
    backgroundColor: colors.panel,
    overflow: 'hidden',
  },
  progressFill: { height: 13, backgroundColor: colors.accent },
  dailyCard: {
    backgroundColor: colors.panel,
    borderRadius: 32,
    padding: 16,
    gap: 24,
  },
  taskList: { gap: 16 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  taskText: { fontFamily: fonts.sans, fontSize: 16, color: colors.text },
  taskInput: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
    paddingVertical: 4,
  },
  emptyText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  addRow: { alignItems: 'flex-end' },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 56,
    backgroundColor: colors.accentRing,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionGap: { gap: 18 },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 26, color: colors.text, letterSpacing: -1 },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
  },
  dayCol: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  dayLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 100,
    backgroundColor: colors.panel,
  },
  heatmapCard: {
    padding: 16,
    borderRadius: 16,
    gap: 10,
  },
  heatmapRow: { flexDirection: 'row', justifyContent: 'space-between' },
  heatCell: { width: 36, height: 16, borderRadius: 4 },
  heatCellToday: { borderWidth: 1.5, borderColor: colors.accentRing },
  streakText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    alignSelf: 'flex-end',
  },
});

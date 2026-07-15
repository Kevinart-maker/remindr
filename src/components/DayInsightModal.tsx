import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '@/theme/colors';
import { formatFullDate } from '@/lib/date';
import { useDayDetail } from '@/hooks/useTasks';

interface DayInsightModalProps {
  dateISO: string | null;
  onClose: () => void;
}

export default function DayInsightModal({ dateISO, onClose }: DayInsightModalProps) {
  const { detail } = useDayDetail(dateISO);

  return (
    <Modal
      visible={!!dateISO}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>{dateISO ? formatFullDate(dateISO) : ''}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={22} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          {detail && detail.total > 0 ? (
            <>
              <Text style={styles.summary}>
                {detail.done} of {detail.total} task{detail.total === 1 ? '' : 's'} done
              </Text>
              <View style={styles.list}>
                {detail.tasks.map((task) => (
                  <View key={task.id} style={styles.taskRow}>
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
                  </View>
                ))}
              </View>
            </>
          ) : (
            <Text style={styles.summary}>No daily tasks recorded for this day.</Text>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    gap: 16,
    maxHeight: '70%',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.serif, fontSize: 28, color: colors.text, letterSpacing: -1 },
  summary: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  list: { gap: 14 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  taskText: { fontFamily: fonts.sans, fontSize: 16, color: colors.text },
});

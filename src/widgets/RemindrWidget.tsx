import React from 'react';
import {
  FlexWidget,
  OverlapWidget,
  SvgWidget,
  TextWidget,
  type WidgetInfo,
} from 'react-native-android-widget';
import type { Task } from '@/types/task';
import { todayLocalISO } from '@/lib/date';
import { CHECKBOX_CHECKED_SVG, CHECKBOX_UNCHECKED_SVG, PLUS_SVG } from './icons';

const FONT_SERIF = 'InstrumentSerif_400Regular';
const FONT_SANS = 'InstrumentSans_400Regular';
const PANEL = '#dedede';
const TRACK = '#eaeaea';
const TEXT_MUTED = 'rgba(0, 0, 0, 0.6)';
const ACCENT = '#4284FA';
const MAX_VISIBLE_TASKS = 5;
const CONTENT_PADDING = 16;

function formatTime(date: Date): string {
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${hours}:${minutes}${ampm}`;
}

// RemoteViews text has no strikethrough style, so fake it with a combining
// long-stroke-overlay character after every glyph.
function strikethrough(text: string): string {
  return text.split('').join('̶') + '̶';
}

interface TaskRowProps {
  task: Task;
}

function TaskRow({ task }: TaskRowProps) {
  return (
    <FlexWidget
      clickAction="TOGGLE_TASK"
      clickActionData={{ id: task.id }}
      style={{
        width: 'match_parent',
        flexDirection: 'row',
        alignItems: 'center',
        flexGap: 8,
      }}
    >
      <SvgWidget
        svg={task.done ? CHECKBOX_CHECKED_SVG : CHECKBOX_UNCHECKED_SVG}
        style={{ width: 14, height: 14 }}
      />
      <TextWidget
        text={task.done ? strikethrough(task.title) : task.title}
        truncate="END"
        maxLines={1}
        style={{
          fontFamily: FONT_SANS,
          fontSize: 16,
          color: task.done ? TEXT_MUTED : '#000000',
        }}
      />
    </FlexWidget>
  );
}

export interface RemindrWidgetProps {
  tasks: Task[];
  widgetWidth: number;
}

export function RemindrWidget({ tasks, widgetWidth }: RemindrWidgetProps) {
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const left = total - doneCount;
  const ratio = total > 0 ? doneCount / total : 0;

  const contentWidth = Math.max(0, (widgetWidth || 320) - CONTENT_PADDING * 2);
  const fillWidth = Math.round(contentWidth * ratio);

  const statusLabel =
    total === 0 ? 'No tasks yet' : left === 0 ? 'All done!' : `${left} task${left === 1 ? '' : 's'} left`;

  const visibleTasks = tasks.slice(0, MAX_VISIBLE_TASKS);
  const hiddenCount = total - visibleTasks.length;

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        backgroundColor: PANEL,
        borderRadius: 32,
        padding: 16,
        flexGap: 20,
      }}
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <TextWidget text="Remindr" style={{ fontFamily: FONT_SERIF, fontSize: 32, color: '#000000' }} />
        <TextWidget
          text={formatTime(new Date())}
          style={{ fontFamily: FONT_SANS, fontSize: 16, color: TEXT_MUTED }}
        />
      </FlexWidget>

      <FlexWidget style={{ width: 'match_parent', flexDirection: 'column', flexGap: 8 }}>
        <OverlapWidget
          style={{
            width: 'match_parent',
            height: 19,
            backgroundColor: TRACK,
            borderRadius: 16,
            overflow: 'hidden',
          }}
        >
          <FlexWidget
            style={{
              width: Math.max(0, fillWidth),
              height: 19,
              borderRadius: 16,
              backgroundGradient: { from: '#a6c6ff', to: '#1c6bf8', orientation: 'LEFT_RIGHT' },
            }}
          />
        </OverlapWidget>
        <TextWidget
          text={statusLabel}
          style={{ width: 'match_parent', textAlign: 'right', fontFamily: FONT_SANS, fontSize: 12, color: TEXT_MUTED }}
        />
      </FlexWidget>

      <FlexWidget style={{ width: 'match_parent', flexDirection: 'column', flexGap: 12 }}>
        {visibleTasks.length === 0 ? (
          <TextWidget
            text="Tap + to add your first task"
            style={{ fontFamily: FONT_SANS, fontSize: 14, color: TEXT_MUTED }}
          />
        ) : (
          visibleTasks.map((task) => <TaskRow key={task.id} task={task} />)
        )}
        {hiddenCount > 0 && (
          <TextWidget
            text={`+${hiddenCount} more`}
            style={{ fontFamily: FONT_SANS, fontSize: 13, color: TEXT_MUTED }}
          />
        )}
      </FlexWidget>

      <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'flex-end' }}>
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'remindr://add-task' }}
          style={{
            width: 46,
            height: 46,
            borderRadius: 23,
            backgroundColor: ACCENT,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SvgWidget svg={PLUS_SVG} style={{ width: 22, height: 22 }} />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}

export function buildRemindrWidgetTree(allTasks: Task[], widgetInfo: WidgetInfo) {
  const today = todayLocalISO();
  const tasks = allTasks
    .filter((t) => t.type === 'daily' && t.date === today)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  return <RemindrWidget tasks={tasks} widgetWidth={widgetInfo.width} />;
}

import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { getTasks, updateTask } from '@/lib/storage';
import { buildRemindrWidgetTree } from './RemindrWidget';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  if (props.widgetInfo.widgetName !== 'DailyTasks') return;

  if (props.widgetAction === 'WIDGET_CLICK' && props.clickAction === 'TOGGLE_TASK') {
    const id = props.clickActionData?.id;
    if (typeof id === 'string') {
      const tasks = await getTasks();
      const task = tasks.find((t) => t.id === id);
      if (task) await updateTask(id, { done: !task.done });
    }
  }

  if (props.widgetAction === 'WIDGET_DELETED') return;

  const tasks = await getTasks();
  props.renderWidget(buildRemindrWidgetTree(tasks, props.widgetInfo));
}

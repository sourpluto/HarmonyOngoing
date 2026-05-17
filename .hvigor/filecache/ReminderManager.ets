import reminderAgent from '@ohos.reminderAgent';
import notificationManager from '@ohos.notificationManager';
import { ToDo } from '../model/ToDo';
import { BusinessError } from '@kit.BasicServicesKit';
import { hilog } from '@kit.PerformanceAnalysisKit';

export class ReminderManager {
  // 请求通知权限（在应用启动时调用一次）
  static async requestNotificationPermission() {
    try {
      await notificationManager.requestEnableNotification();
    } catch (err) {
      hilog.error(0x0000, 'Reminder', `request notification failed: ${JSON.stringify(err)}`);
    }
  }

  // 添加到期提醒
  static async addReminder(todo: ToDo): Promise<number | null> {
    if (!todo.deadline || todo.deadline <= Date.now()) {
      return null;
    }
    const deadlineDate = new Date(todo.deadline);
    const hour = deadlineDate.getHours();
    const minute = deadlineDate.getMinutes();

    let reminder: reminderAgent.ReminderRequestAlarm = {
      reminderType: reminderAgent.ReminderType.REMINDER_TYPE_ALARM,
      title: '待办到期提醒',
      content: `事项“${todo.name}”已到期，请及时处理！`,
      hour: hour,
      minute: minute,
      daysOfWeek: [],  // 单次提醒
      actionButton: [
        {
          title: '关闭',
          type: reminderAgent.ActionButtonType.ACTION_BUTTON_TYPE_CLOSE
        }
      ],
      wantAgent: {},   // 可选：点击通知跳转到应用
      notificationId: -1
    };
    try {
      const reminderId = await reminderAgent.publishReminder(reminder);
      hilog.info(0x0000, 'Reminder', `addReminder success, id=${reminderId}`);
      return reminderId;
    } catch (err) {
      let e = err as BusinessError;
      hilog.error(0x0000, 'Reminder', `publishReminder failed: ${e.message}`);
      return null;
    }
  }

  // 取消提醒（如果后续需要编辑截止时间可调用）
  static async cancelReminder(reminderId: number) {
    try {
      await reminderAgent.cancelReminder(reminderId);
    } catch (err) {
      hilog.error(0x0000, 'Reminder', `cancelReminder failed: ${JSON.stringify(err)}`);
    }
  }
}
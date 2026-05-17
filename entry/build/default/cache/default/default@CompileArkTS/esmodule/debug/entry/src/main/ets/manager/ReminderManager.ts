import type { ToDo } from '../model/ToDo';
import hilog from "@ohos:hilog";
export class ReminderManager {
    private static timer: number = -1;
    private static checkedReminders: Set<string> = new Set(); // 已提醒过的待办ID
    // 启动定时检查（每10秒检查一次，便于测试）
    static startReminderCheck(getTodos: () => ToDo[], showDialog: (title: string, msg: string) => void) {
        if (ReminderManager.timer !== -1) {
            clearInterval(ReminderManager.timer);
        }
        // 立即检查一次
        ReminderManager.checkReminders(getTodos, showDialog);
        // 每10秒检查一次（便于测试，实际可改为60秒）
        ReminderManager.timer = setInterval(() => {
            ReminderManager.checkReminders(getTodos, showDialog);
        }, 10 * 1000); // 10秒
        hilog.info(0x0000, 'Reminder', '✅ Reminder check started (every 10 seconds)');
    }
    // 停止定时检查
    static stopReminderCheck() {
        if (ReminderManager.timer !== -1) {
            clearInterval(ReminderManager.timer);
            ReminderManager.timer = -1;
            hilog.info(0x0000, 'Reminder', 'Reminder check stopped');
        }
    }
    // 检查所有待办的提醒
    private static checkReminders(getTodos: () => ToDo[], showDialog: (title: string, msg: string) => void) {
        const now = Date.now();
        const todos = getTodos();
        hilog.info(0x0000, 'Reminder', `Checking reminders, total=${todos.length}, now=${new Date(now).toLocaleString()}`);
        for (const todo of todos) {
            if (todo.isCompleted || !todo.deadline) {
                continue;
            }
            const deadline = todo.deadline;
            const preDeadline = deadline - 2 * 60 * 60 * 1000; // 提前2小时
            const reminderKey = todo.key;
            // 检查是否需要"即将到期"提醒（提前2小时）
            if (now >= preDeadline && now < deadline) {
                const preKey = `${reminderKey}_pre`;
                if (!ReminderManager.checkedReminders.has(preKey)) {
                    ReminderManager.checkedReminders.add(preKey);
                    const minutesLeft = Math.ceil((deadline - now) / 60000);
                    showDialog('⏰ 待办即将到期', `"${todo.name}" 将在 ${minutesLeft} 分钟后到期！`);
                    hilog.info(0x0000, 'Reminder', `🔔 Pre-reminder triggered: ${todo.name}, minutes left=${minutesLeft}`);
                }
            }
            // 检查是否需要"已到期"提醒
            if (now >= deadline) {
                const deadlineKey = `${reminderKey}_deadline`;
                if (!ReminderManager.checkedReminders.has(deadlineKey)) {
                    ReminderManager.checkedReminders.add(deadlineKey);
                    showDialog('⚠️ 待办已到期', `"${todo.name}" 已到期，请及时处理！`);
                    hilog.info(0x0000, 'Reminder', `🔔 Deadline reminder triggered: ${todo.name}`);
                }
            }
        }
    }
    // 添加提醒（现在只是记录日志，实际提醒由定时器处理）
    static async addReminders(todo: ToDo): Promise<void> {
        if (!todo.deadline || todo.deadline <= Date.now()) {
            hilog.warn(0x0000, 'Reminder', `Invalid deadline: ${todo.deadline}`);
            return;
        }
        hilog.info(0x0000, 'Reminder', `📝 Reminder set for "${todo.name}": ` +
            `deadline=${new Date(todo.deadline).toLocaleString()}, ` +
            `preDeadline=${new Date(todo.deadline - 2 * 60 * 60 * 1000).toLocaleString()}`);
    }
    // 清除已完成的待办提醒记录
    static clearReminderRecord(todoKey: string) {
        ReminderManager.checkedReminders.delete(`${todoKey}_pre`);
        ReminderManager.checkedReminders.delete(`${todoKey}_deadline`);
    }
}

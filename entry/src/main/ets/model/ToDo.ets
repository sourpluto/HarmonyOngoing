/*
 * Copyright (c) 2024 Huawei Device Co., Ltd.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { util } from '@kit.ArkTS'

/**
 * Indicates the type of a to-do task.
 * @class
 */
@Observed
export class ToDo {
  key: string = util.generateRandomUUID(true);
  name: string;
  isCompleted: boolean = false;
  completeTime?: string;          // 完成时间（格式：YYYY-MM-DD HH:MM:SS）
  deadline?: number;              // 截止时间戳（毫秒），用于到期提醒
  reminderId?: number;            // 到期提醒ID（用于取消提醒）
  preReminderId?: number;         // 到期前2小时提醒ID

  /**
   * Creates a new instance of a to-do item.
   * @param {string} name - To-do item name.
   * @param {number} deadline - Optional deadline timestamp.
   */
  constructor(name: string, deadline?: number) {
    this.name = name;
    this.deadline = deadline;
  }

  /**
   * Set the completion time to current time.
   */
  setCompleteTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    this.completeTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  /**
   * Clear completion time when task is reopened.
   */
  clearCompleteTime() {
    this.completeTime = undefined;
  }
}
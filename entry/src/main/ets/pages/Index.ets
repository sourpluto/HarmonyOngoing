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

import { ToDo } from '../model/ToDo';
import { ToDoListItem } from '../view/TodoListItem';
import { STYLE_CONFIG, Constant } from '../common/Constants';
import { BusinessError } from '@kit.BasicServicesKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { ReminderManager } from '../manager/ReminderManager';

@Extend(Image)
function ImageStyle() {
  .width(STYLE_CONFIG.IMAGE_SIZE)
  .aspectRatio(1)
  .margin(STYLE_CONFIG.IMAGE_MARGIN)
}

@Entry
@Component
struct ToDoList {
  @State toDoData: ToDo[] = [];
  @State achieveData: ToDo[] = [];
  @State currentTime: number = Date.now(); // 用于触发UI刷新
  private refreshTimer: number = -1; // 定时刷新计时器

  // 显示提醒弹窗（添加防抖，避免多个弹窗同时显示）
  private lastDialogTime: number = 0;
  showReminderDialog(title: string, message: string) {
    const now = Date.now();
    // 如果距离上次弹窗不到1秒，则延迟显示
    if (now - this.lastDialogTime < 1000) {
      setTimeout(() => {
        this.showReminderDialog(title, message);
      }, 1000);
      return;
    }
    this.lastDialogTime = now;
    
    this.getUIContext().showAlertDialog({
      title: title,
      message: message,
      autoCancel: false,
      alignment: DialogAlignment.Center,
      primaryButton: {
        value: '知道了',
        action: () => {}
      }
    });
  }

  aboutToAppear() {
    // 启动定时提醒检查（每10秒检查一次）
    ReminderManager.startReminderCheck(
      () => this.toDoData,
      (title: string, msg: string) => {
        this.showReminderDialog(title, msg);
      }
    );

    // 启动UI刷新定时器（每秒刷新一次，确保过期状态实时更新）
    this.refreshTimer = setInterval(() => {
      this.currentTime = Date.now();
    }, 1000);
  }

  aboutToDisappear() {
    // 停止定时提醒检查
    ReminderManager.stopReminderCheck();
    // 停止UI刷新定时器
    if (this.refreshTimer !== -1) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = -1;
    }
  }

  /**
   * Delete a to-do/completed item.
   */
  deleteTodoItem(item: ToDo) {
    if (item.isCompleted) {
      this.achieveData = this.achieveData.filter(todoItem => item.key !== todoItem.key);
    } else {
      this.toDoData = this.toDoData.filter(todoItem => item.key !== todoItem.key);
    }
    try {
      this.getUIContext().getPromptAction().showToast({ message: $r('app.string.deleted') });
    } catch (error) {
      let err = error as BusinessError;
      hilog.error(0x0000, 'Index', `showToast failed. error code=${error.code}, message=${error.message}`);
    }
  }

  // Item Swipe left to display the toolbar.
  @Builder
  itemEnd(item: ToDo) {
    Row({ space: STYLE_CONFIG.ICON_GUTTER }) {
      Image($r('app.media.ic_public_settings_filled')).ImageStyle()
        .onClick(() => {
          this.getUIContext().getPromptAction().showToast({ message: $r('app.string.incomplete') });
        })
      Image($r('app.media.ic_public_detail_filled')).ImageStyle()
        .onClick(() => {
          this.getUIContext().getPromptAction().showToast({ message: $r('app.string.incomplete') });
        })
      Image($r('app.media.ic_public_delete_filled')).ImageStyle()
        .onClick(() => {
          this.deleteTodoItem(item);
        })
    }
    .padding(STYLE_CONFIG.OPERATION_BUTTON_PADDING)
    .justifyContent(FlexAlign.SpaceEvenly)
  }

  build() {
    Column() {
      Row({ space: STYLE_CONFIG.LIST_ITEM_GUTTER }) {
        Text($r('app.string.todo'))
          .fontSize($r('sys.float.ohos_id_text_size_headline7'))
        Blank()
        Image($r('app.media.ic_public_add_filled'))
          .width(STYLE_CONFIG.MENU_IMAGE_SIZE)
          .aspectRatio(1)
          .onClick(() => {
            // 先选择待办名称（预定义列表）
            this.getUIContext().showTextPickerDialog({
              range: this.getUIContext().getHostContext()?.resourceManager.getStringArrayValueSync($r('app.strarray.available_things').id),
              onAccept: (value: TextPickerResult) => {
                const selectedName = this.getUIContext().getHostContext()?.resourceManager
                  .getStringArrayValueSync($r('app.strarray.available_things').id)[Number(value.index)];
                // 第一步：选择日期
                this.getUIContext().showDatePickerDialog({
                  start: new Date(),
                  end: new Date('2100-12-31'),
                  selected: new Date(),
                  onAccept: (date: DatePickerResult) => {
                    // 第二步：选择时间（精确到时分）
                    this.getUIContext().showTimePickerDialog({
                      selected: new Date(),
                      onAccept: (time: TimePickerResult) => {
                        // 组合日期和时间
                        let deadline = new Date(date.year, date.month, date.day, time.hour, time.minute, 0).getTime();
                        if (deadline <= Date.now()) {
                          deadline = Date.now() + 60 * 60 * 1000; // 至少1小时后
                        }
                        const newTodo = new ToDo(selectedName, deadline);
                        this.toDoData.unshift(newTodo);
                        // 添加到期提醒（包括到期前2小时提醒）
                        ReminderManager.addReminders(newTodo);
                        this.getUIContext().getPromptAction().showToast({ message: '添加成功，已设置提醒' });
                      },
                      onCancel: () => {
                        // 用户取消时间选择，使用默认时间 23:59
                        let deadline = new Date(date.year, date.month, date.day, 23, 59, 0).getTime();
                        if (deadline <= Date.now()) {
                          deadline = Date.now() + 60 * 60 * 1000;
                        }
                        const newTodo = new ToDo(selectedName, deadline);
                        this.toDoData.unshift(newTodo);
                        ReminderManager.addReminders(newTodo);
                        this.getUIContext().getPromptAction().showToast({ message: '添加成功（默认时间：23:59）' });
                      }
                    });
                  },
                  onCancel: () => {
                    // 用户取消了日期选择，使用默认时间（明天同一时间）
                    const defaultDeadline = Date.now() + 24 * 60 * 60 * 1000;
                    const newTodo = new ToDo(selectedName, defaultDeadline);
                    this.toDoData.unshift(newTodo);
                    ReminderManager.addReminders(newTodo);
                    this.getUIContext().getPromptAction().showToast({ message: '添加成功（默认提醒：明天）' });
                  }
                });
              }
            });
          })
      }
      .height(Constant.PERCENT_12)
      .width(Constant.PERCENT_FULL)
      .padding({
        left: $r('sys.float.ohos_id_max_padding_start'),
        right: $r('sys.float.ohos_id_max_padding_end'),
      })
      .backgroundColor(Color.White)

      // 待办列表（已完成在上，未完成在下）
      List({ initialIndex: 0, space: STYLE_CONFIG.LIST_ITEM_GUTTER }) {
        // 已完成部分
        if (this.achieveData.length !== 0) {
          ListItem() {
            Text($r('app.string.done'))
              .fontSize($r('sys.float.ohos_id_text_size_headline8'))
          }
        }
        ForEach(this.achieveData, (toDoItem: ToDo) => {
          ListItem() {
            ToDoListItem({
              toDoItem: toDoItem,
              achieveData: this.achieveData,
              toDoData: this.toDoData,
              currentTime: this.currentTime
            })
          }
          .swipeAction({ end: this.itemEnd(toDoItem), edgeEffect: SwipeEdgeEffect.Spring })
        }, (toDoItem: ToDo) => toDoItem.key)

        // 未完成部分
        if (this.toDoData.length !== 0) {
          ListItem() {
            Text($r('app.string.undo'))
              .fontSize($r('sys.float.ohos_id_text_size_headline8'))
          }
        }
        ForEach(this.toDoData, (toDoItem: ToDo) => {
          ListItem() {
            ToDoListItem({
              toDoItem: toDoItem,
              achieveData: this.achieveData,
              toDoData: this.toDoData,
              currentTime: this.currentTime
            })
          }
          .swipeAction({ end: this.itemEnd(toDoItem), edgeEffect: SwipeEdgeEffect.Spring })
        }, (toDoItem: ToDo) => toDoItem.key)
      }
      .layoutWeight(1)
      .listDirection(Axis.Vertical)
      .edgeEffect(EdgeEffect.Spring)
      .padding({
        top: $r('sys.float.ohos_id_default_padding_top'),
        left: $r('sys.float.ohos_id_default_padding_start'),
        right: $r('sys.float.ohos_id_default_padding_end'),
      })
    }
    .backgroundColor($r('app.color.background_color'))
    .height(Constant.PERCENT_FULL)
    .width(Constant.PERCENT_FULL)
  }
}
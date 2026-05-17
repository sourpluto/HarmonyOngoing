if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ToDoList_Params {
    toDoData?: ToDo[];
    achieveData?: ToDo[];
    currentTime?: number;
    refreshTimer?: number;
    lastDialogTime?: number;
}
import { ToDo } from "@bundle:com.example.listitemedit/entry/ets/model/ToDo";
import { ToDoListItem } from "@bundle:com.example.listitemedit/entry/ets/view/TodoListItem";
import { STYLE_CONFIG, Constant } from "@bundle:com.example.listitemedit/entry/ets/common/Constants";
import type { BusinessError } from "@ohos:base";
import hilog from "@ohos:hilog";
import { ReminderManager } from "@bundle:com.example.listitemedit/entry/ets/manager/ReminderManager";
function __Image__ImageStyle(): void {
    Image.width(STYLE_CONFIG.IMAGE_SIZE);
    Image.aspectRatio(1);
    Image.margin(STYLE_CONFIG.IMAGE_MARGIN);
}
class ToDoList extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__toDoData = new ObservedPropertyObjectPU([], this, "toDoData");
        this.__achieveData = new ObservedPropertyObjectPU([], this, "achieveData");
        this.__currentTime = new ObservedPropertySimplePU(Date.now(), this, "currentTime");
        this.refreshTimer = -1;
        this.lastDialogTime = 0;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ToDoList_Params) {
        if (params.toDoData !== undefined) {
            this.toDoData = params.toDoData;
        }
        if (params.achieveData !== undefined) {
            this.achieveData = params.achieveData;
        }
        if (params.currentTime !== undefined) {
            this.currentTime = params.currentTime;
        }
        if (params.refreshTimer !== undefined) {
            this.refreshTimer = params.refreshTimer;
        }
        if (params.lastDialogTime !== undefined) {
            this.lastDialogTime = params.lastDialogTime;
        }
    }
    updateStateVars(params: ToDoList_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__toDoData.purgeDependencyOnElmtId(rmElmtId);
        this.__achieveData.purgeDependencyOnElmtId(rmElmtId);
        this.__currentTime.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__toDoData.aboutToBeDeleted();
        this.__achieveData.aboutToBeDeleted();
        this.__currentTime.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __toDoData: ObservedPropertyObjectPU<ToDo[]>;
    get toDoData() {
        return this.__toDoData.get();
    }
    set toDoData(newValue: ToDo[]) {
        this.__toDoData.set(newValue);
    }
    private __achieveData: ObservedPropertyObjectPU<ToDo[]>;
    get achieveData() {
        return this.__achieveData.get();
    }
    set achieveData(newValue: ToDo[]) {
        this.__achieveData.set(newValue);
    }
    private __currentTime: ObservedPropertySimplePU<number>; // 用于触发UI刷新
    get currentTime() {
        return this.__currentTime.get();
    }
    set currentTime(newValue: number) {
        this.__currentTime.set(newValue);
    }
    private refreshTimer: number; // 定时刷新计时器
    // 显示提醒弹窗（添加防抖，避免多个弹窗同时显示）
    private lastDialogTime: number;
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
                action: () => { }
            }
        });
    }
    aboutToAppear() {
        // 启动定时提醒检查（每10秒检查一次）
        ReminderManager.startReminderCheck(() => this.toDoData, (title: string, msg: string) => {
            this.showReminderDialog(title, msg);
        });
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
        }
        else {
            this.toDoData = this.toDoData.filter(todoItem => item.key !== todoItem.key);
        }
        try {
            this.getUIContext().getPromptAction().showToast({ message: { "id": 16777220, "type": 10003, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" } });
        }
        catch (error) {
            let err = error as BusinessError;
            hilog.error(0x0000, 'Index', `showToast failed. error code=${error.code}, message=${error.message}`);
        }
    }
    // Item Swipe left to display the toolbar.
    itemEnd(item: ToDo, parent = null) {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: STYLE_CONFIG.ICON_GUTTER });
            Row.padding(STYLE_CONFIG.OPERATION_BUTTON_PADDING);
            Row.justifyContent(FlexAlign.SpaceEvenly);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777237, "type": 20000, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
            __Image__ImageStyle();
            Image.onClick(() => {
                this.getUIContext().getPromptAction().showToast({ message: { "id": 16777223, "type": 10003, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" } });
            });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777235, "type": 20000, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
            __Image__ImageStyle();
            Image.onClick(() => {
                this.getUIContext().getPromptAction().showToast({ message: { "id": 16777223, "type": 10003, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" } });
            });
        }, Image);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777234, "type": 20000, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
            __Image__ImageStyle();
            Image.onClick(() => {
                this.deleteTodoItem(item);
            });
        }, Image);
        Row.pop();
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.backgroundColor({ "id": 16777229, "type": 10001, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
            Column.height(Constant.PERCENT_FULL);
            Column.width(Constant.PERCENT_FULL);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: STYLE_CONFIG.LIST_ITEM_GUTTER });
            Row.height(Constant.PERCENT_12);
            Row.width(Constant.PERCENT_FULL);
            Row.padding({
                left: { "id": 125829724, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" },
                right: { "id": 125829726, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" },
            });
            Row.backgroundColor(Color.White);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Text.create({ "id": 16777226, "type": 10003, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
            Text.fontSize({ "id": 125829675, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
        }, Text);
        Text.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Image.create({ "id": 16777233, "type": 20000, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
            Image.width(STYLE_CONFIG.MENU_IMAGE_SIZE);
            Image.aspectRatio(1);
            Image.onClick(() => {
                // 先选择待办名称（预定义列表）
                this.getUIContext().showTextPickerDialog({
                    range: this.getUIContext().getHostContext()?.resourceManager.getStringArrayValueSync({ "id": 16777228, "type": 10009, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" }.id),
                    onAccept: (value: TextPickerResult) => {
                        const selectedName = this.getUIContext().getHostContext()?.resourceManager
                            .getStringArrayValueSync({ "id": 16777228, "type": 10009, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" }.id)[Number(value.index)];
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
            });
        }, Image);
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 待办列表（已完成在上，未完成在下）
            List.create({ initialIndex: 0, space: STYLE_CONFIG.LIST_ITEM_GUTTER });
            // 待办列表（已完成在上，未完成在下）
            List.layoutWeight(1);
            // 待办列表（已完成在上，未完成在下）
            List.listDirection(Axis.Vertical);
            // 待办列表（已完成在上，未完成在下）
            List.edgeEffect(EdgeEffect.Spring);
            // 待办列表（已完成在上，未完成在下）
            List.padding({
                top: { "id": 125829727, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" },
                left: { "id": 125829723, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" },
                right: { "id": 125829725, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" },
            });
        }, List);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 已完成部分
            if (this.achieveData.length !== 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    {
                        const itemCreation = (elmtId, isInitialRender) => {
                            ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                            ListItem.create(deepRenderFunction, true);
                            if (!isInitialRender) {
                                ListItem.pop();
                            }
                            ViewStackProcessor.StopGetAccessRecording();
                        };
                        const itemCreation2 = (elmtId, isInitialRender) => {
                            ListItem.create(deepRenderFunction, true);
                        };
                        const deepRenderFunction = (elmtId, isInitialRender) => {
                            itemCreation(elmtId, isInitialRender);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create({ "id": 16777221, "type": 10003, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                                Text.fontSize({ "id": 125829676, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                            }, Text);
                            Text.pop();
                            ListItem.pop();
                        };
                        this.observeComponentCreation2(itemCreation2, ListItem);
                        ListItem.pop();
                    }
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const toDoItem = _item;
                {
                    const itemCreation = (elmtId, isInitialRender) => {
                        ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                        ListItem.create(deepRenderFunction, true);
                        if (!isInitialRender) {
                            ListItem.pop();
                        }
                        ViewStackProcessor.StopGetAccessRecording();
                    };
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        ListItem.create(deepRenderFunction, true);
                        ListItem.swipeAction({ end: this.itemEnd.bind(this, toDoItem), edgeEffect: SwipeEdgeEffect.Spring });
                    };
                    const deepRenderFunction = (elmtId, isInitialRender) => {
                        itemCreation(elmtId, isInitialRender);
                        {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                if (isInitialRender) {
                                    let componentCall = new ToDoListItem(this, {
                                        toDoItem: toDoItem,
                                        achieveData: this.__achieveData,
                                        toDoData: this.__toDoData,
                                        currentTime: this.__currentTime
                                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 208, col: 13 });
                                    ViewPU.create(componentCall);
                                    let paramsLambda = () => {
                                        return {
                                            toDoItem: toDoItem,
                                            achieveData: this.achieveData,
                                            toDoData: this.toDoData,
                                            currentTime: this.currentTime
                                        };
                                    };
                                    componentCall.paramsGenerator_ = paramsLambda;
                                }
                                else {
                                    this.updateStateVarsOfChildByElmtId(elmtId, {
                                        toDoItem: toDoItem
                                    });
                                }
                            }, { name: "ToDoListItem" });
                        }
                        ListItem.pop();
                    };
                    this.observeComponentCreation2(itemCreation2, ListItem);
                    ListItem.pop();
                }
            };
            this.forEachUpdateFunction(elmtId, this.achieveData, forEachItemGenFunction, (toDoItem: ToDo) => toDoItem.key, false, false);
        }, ForEach);
        ForEach.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 未完成部分
            if (this.toDoData.length !== 0) {
                this.ifElseBranchUpdateFunction(0, () => {
                    {
                        const itemCreation = (elmtId, isInitialRender) => {
                            ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                            ListItem.create(deepRenderFunction, true);
                            if (!isInitialRender) {
                                ListItem.pop();
                            }
                            ViewStackProcessor.StopGetAccessRecording();
                        };
                        const itemCreation2 = (elmtId, isInitialRender) => {
                            ListItem.create(deepRenderFunction, true);
                        };
                        const deepRenderFunction = (elmtId, isInitialRender) => {
                            itemCreation(elmtId, isInitialRender);
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                Text.create({ "id": 16777227, "type": 10003, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                                Text.fontSize({ "id": 125829676, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                            }, Text);
                            Text.pop();
                            ListItem.pop();
                        };
                        this.observeComponentCreation2(itemCreation2, ListItem);
                        ListItem.pop();
                    }
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = _item => {
                const toDoItem = _item;
                {
                    const itemCreation = (elmtId, isInitialRender) => {
                        ViewStackProcessor.StartGetAccessRecordingFor(elmtId);
                        ListItem.create(deepRenderFunction, true);
                        if (!isInitialRender) {
                            ListItem.pop();
                        }
                        ViewStackProcessor.StopGetAccessRecording();
                    };
                    const itemCreation2 = (elmtId, isInitialRender) => {
                        ListItem.create(deepRenderFunction, true);
                        ListItem.swipeAction({ end: this.itemEnd.bind(this, toDoItem), edgeEffect: SwipeEdgeEffect.Spring });
                    };
                    const deepRenderFunction = (elmtId, isInitialRender) => {
                        itemCreation(elmtId, isInitialRender);
                        {
                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                if (isInitialRender) {
                                    let componentCall = new ToDoListItem(this, {
                                        toDoItem: toDoItem,
                                        achieveData: this.__achieveData,
                                        toDoData: this.__toDoData,
                                        currentTime: this.__currentTime
                                    }, undefined, elmtId, () => { }, { page: "entry/src/main/ets/pages/Index.ets", line: 227, col: 13 });
                                    ViewPU.create(componentCall);
                                    let paramsLambda = () => {
                                        return {
                                            toDoItem: toDoItem,
                                            achieveData: this.achieveData,
                                            toDoData: this.toDoData,
                                            currentTime: this.currentTime
                                        };
                                    };
                                    componentCall.paramsGenerator_ = paramsLambda;
                                }
                                else {
                                    this.updateStateVarsOfChildByElmtId(elmtId, {
                                        toDoItem: toDoItem
                                    });
                                }
                            }, { name: "ToDoListItem" });
                        }
                        ListItem.pop();
                    };
                    this.observeComponentCreation2(itemCreation2, ListItem);
                    ListItem.pop();
                }
            };
            this.forEachUpdateFunction(elmtId, this.toDoData, forEachItemGenFunction, (toDoItem: ToDo) => toDoItem.key, false, false);
        }, ForEach);
        ForEach.pop();
        // 待办列表（已完成在上，未完成在下）
        List.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "ToDoList";
    }
}
registerNamedRoute(() => new ToDoList(undefined, {}), "", { bundleName: "com.example.listitemedit", moduleName: "entry", pagePath: "pages/Index", pageFullPath: "entry/src/main/ets/pages/Index", integratedHsp: "false", moduleType: "followWithHap" });

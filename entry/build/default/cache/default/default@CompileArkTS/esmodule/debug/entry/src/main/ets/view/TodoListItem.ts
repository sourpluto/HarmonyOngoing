if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface ToDoListItem_Params {
    UIContext?;
    achieveData?: ToDo[];
    toDoData?: ToDo[];
    currentTime?: number;
    toDoItem?: ToDo;
    isEdited?: boolean;
}
import { STYLE_CONFIG, Constant } from "@bundle:com.example.listitemedit/entry/ets/common/Constants";
import type { ToDo } from '../model/ToDo';
import { ReminderManager } from "@bundle:com.example.listitemedit/entry/ets/manager/ReminderManager";
export class ToDoListItem extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.UIContext = this.getUIContext();
        this.__achieveData = new SynchedPropertyObjectTwoWayPU(params.achieveData, this, "achieveData");
        this.__toDoData = new SynchedPropertyObjectTwoWayPU(params.toDoData, this, "toDoData");
        this.__currentTime = new SynchedPropertySimpleTwoWayPU(params.currentTime, this, "currentTime");
        this.__toDoItem = new SynchedPropertyNesedObjectPU(params.toDoItem, this, "toDoItem");
        this.__isEdited = new ObservedPropertySimplePU(false, this, "isEdited");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: ToDoListItem_Params) {
        if (params.UIContext !== undefined) {
            this.UIContext = params.UIContext;
        }
        this.__toDoItem.set(params.toDoItem);
        if (params.isEdited !== undefined) {
            this.isEdited = params.isEdited;
        }
    }
    updateStateVars(params: ToDoListItem_Params) {
        this.__toDoItem.set(params.toDoItem);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__achieveData.purgeDependencyOnElmtId(rmElmtId);
        this.__toDoData.purgeDependencyOnElmtId(rmElmtId);
        this.__currentTime.purgeDependencyOnElmtId(rmElmtId);
        this.__toDoItem.purgeDependencyOnElmtId(rmElmtId);
        this.__isEdited.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__achieveData.aboutToBeDeleted();
        this.__toDoData.aboutToBeDeleted();
        this.__currentTime.aboutToBeDeleted();
        this.__toDoItem.aboutToBeDeleted();
        this.__isEdited.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private UIContext;
    private __achieveData: SynchedPropertySimpleOneWayPU<ToDo[]>;
    get achieveData() {
        return this.__achieveData.get();
    }
    set achieveData(newValue: ToDo[]) {
        this.__achieveData.set(newValue);
    }
    private __toDoData: SynchedPropertySimpleOneWayPU<ToDo[]>;
    get toDoData() {
        return this.__toDoData.get();
    }
    set toDoData(newValue: ToDo[]) {
        this.__toDoData.set(newValue);
    }
    private __currentTime: SynchedPropertySimpleTwoWayPU<number>; // 接收父组件的时间更新，触发UI刷新
    get currentTime() {
        return this.__currentTime.get();
    }
    set currentTime(newValue: number) {
        this.__currentTime.set(newValue);
    }
    private __toDoItem: SynchedPropertyNesedObjectPU<ToDo>;
    get toDoItem() {
        return this.__toDoItem.get();
    }
    private __isEdited: ObservedPropertySimplePU<boolean>;
    get isEdited() {
        return this.__isEdited.get();
    }
    set isEdited(newValue: boolean) {
        this.__isEdited.set(newValue);
    }
    /**
     * Add a completed data item.
     */
    addAchieveData() {
        this.toDoItem.isCompleted = !this.toDoItem.isCompleted;
        this.UIContext.animateTo({ duration: STYLE_CONFIG.ANIMATION_DURATION }, () => {
            if (this.toDoItem.isCompleted) {
                // 记录完成时间
                this.toDoItem.setCompleteTime();
                // 清除提醒记录
                ReminderManager.clearReminderRecord(this.toDoItem.key);
                let tempData = this.toDoData.filter(item => item.key !== this.toDoItem.key);
                this.toDoData = tempData;
                this.achieveData.push(this.toDoItem);
            }
            else {
                // 取消完成时清除完成时间
                this.toDoItem.clearCompleteTime();
                let tempData = this.achieveData.filter(item => item.key !== this.toDoItem.key);
                this.achieveData = tempData;
                this.toDoData.push(this.toDoItem);
            }
        });
    }
    /**
     * 格式化截止时间显示
     */
    formatDeadline(deadline: number): string {
        const date = new Date(deadline);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}`;
    }
    /**
     * 判断是否过期（使用currentTime确保响应式更新）
     */
    isOverdue(deadline: number): boolean {
        // 使用currentTime而不是Date.now()，确保时间变化时触发UI更新
        return deadline < this.currentTime;
    }
    /**
     * 获取待办文字颜色（过期未完成显示灰色）
     */
    getItemTextColor(): ResourceColor {
        // 已完成：默认颜色
        if (this.toDoItem.isCompleted) {
            return { "id": 125829210, "type": 10001, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" };
        }
        // 未完成但已过期：灰色
        if (this.toDoItem.deadline && this.isOverdue(this.toDoItem.deadline)) {
            return '#999999'; // 灰色
        }
        // 正常未过期：默认颜色
        return { "id": 125829210, "type": 10001, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" };
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create({ justifyContent: FlexAlign.SpaceBetween, alignItems: ItemAlign.Center });
            Flex.width(Constant.PERCENT_FULL);
            Flex.height(STYLE_CONFIG.TODO_ITEM_HEIGHT);
            Flex.padding({
                left: { "id": 125829723, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" },
                right: { "id": 125829725, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" },
                top: STYLE_CONFIG.TODO_ITEM_PADDING_VERTICAL,
                bottom: STYLE_CONFIG.TODO_ITEM_PADDING_VERTICAL
            });
            Flex.borderRadius({ "id": 125829720, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
            Flex.backgroundColor(Color.White);
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: STYLE_CONFIG.ICON_GUTTER });
            Row.width(Constant.PERCENT_FULL);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (!this.isEdited) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.width(STYLE_CONFIG.CUSTOM_CHECKBOX_SIZE);
                        Row.justifyContent(FlexAlign.Center);
                        Row.aspectRatio(1);
                        Row.borderRadius(STYLE_CONFIG.CUSTOM_CHECKBOX_SIZE);
                        Row.backgroundColor(this.toDoItem.isCompleted ? { "id": 125829528, "type": 10001, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" } :
                            Color.Transparent);
                        Row.borderWidth(1);
                        Row.borderColor({ "id": 125829177, "type": 10001, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                        Row.onClick(() => {
                            this.addAchieveData();
                        });
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        if (this.toDoItem.isCompleted) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Image.create({ "id": 16777236, "type": 20000, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                                    Image.width(STYLE_CONFIG.IMAGE_ICON_OK_SIZE);
                                    Image.aspectRatio(1);
                                    Image.borderRadius(STYLE_CONFIG.IMAGE_ICON_OK_SIZE);
                                    Image.fillColor(Color.White);
                                    Image.transition(TransitionEffect.IDENTITY);
                                }, Image);
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(1, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    Row.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 待办名称 + 截止时间/完成时间布局（垂直排列）
                        Column.create({ space: 4 });
                        // 待办名称 + 截止时间/完成时间布局（垂直排列）
                        Column.layoutWeight(1);
                        // 待办名称 + 截止时间/完成时间布局（垂直排列）
                        Column.alignItems(HorizontalAlign.Start);
                    }, Column);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(`${this.toDoItem.name}`);
                        Text.maxLines(1);
                        Text.fontSize({ "id": 125829677, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                        Text.decoration({ type: this.toDoItem.isCompleted ? TextDecorationType.LineThrough : TextDecorationType.None });
                        Text.fontColor(this.getItemTextColor());
                    }, Text);
                    Text.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        If.create();
                        // 显示截止时间或完成时间
                        if (this.toDoItem.isCompleted && this.toDoItem.completeTime) {
                            this.ifElseBranchUpdateFunction(0, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Text.create(`完成于 ${this.toDoItem.completeTime}`);
                                    Text.fontSize(12);
                                    Text.fontColor('#999999');
                                }, Text);
                                Text.pop();
                            });
                        }
                        else if (!this.toDoItem.isCompleted && this.toDoItem.deadline) {
                            this.ifElseBranchUpdateFunction(1, () => {
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    // 显示截止时间，如果过期则标红
                                    Text.create(`截止: ${this.formatDeadline(this.toDoItem.deadline)}`);
                                    // 显示截止时间，如果过期则标红
                                    Text.fontSize(12);
                                    // 显示截止时间，如果过期则标红
                                    Text.fontColor(this.isOverdue(this.toDoItem.deadline) ? '#FF0000' : '#666666');
                                }, Text);
                                // 显示截止时间，如果过期则标红
                                Text.pop();
                            });
                        }
                        else {
                            this.ifElseBranchUpdateFunction(2, () => {
                            });
                        }
                    }, If);
                    If.pop();
                    // 待办名称 + 截止时间/完成时间布局（垂直排列）
                    Column.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    if (!If.canRetake('textEdit')) {
                        this.observeComponentCreation2((elmtId, isInitialRender) => {
                            TextInput.create({ text: `${this.toDoItem.name}` });
                            TextInput.maxLines(1);
                            TextInput.fontSize({ "id": 125829677, "type": 10002, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                            TextInput.layoutWeight(1);
                            TextInput.backgroundColor(Color.Transparent);
                            TextInput.id('textEdit');
                            TextInput.onChange((value: string) => {
                                // Update to-do data.
                                this.toDoItem.name = value;
                            });
                            TextInput.onAppear(() => {
                                // Requests the input box to obtain the focus.
                                focusControl.requestFocus('textEdit');
                            });
                        }, TextInput);
                    }
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Blank.create();
        }, Blank);
        Blank.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.isEdited) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Image.create({ "id": 16777236, "type": 20000, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                        Image.width(STYLE_CONFIG.MENU_IMAGE_SIZE);
                        Image.aspectRatio(1);
                        Image.onClick(() => {
                            this.isEdited = false;
                        });
                    }, Image);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create({ "id": 16777222, "type": 10003, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                        Text.fontColor({ "id": 125829216, "type": 10001, params: [], "bundleName": "com.example.listitemedit", "moduleName": "entry" });
                        Text.onClick(() => {
                            this.isEdited = true;
                        });
                    }, Text);
                    Text.pop();
                });
            }
        }, If);
        If.pop();
        Row.pop();
        Flex.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}

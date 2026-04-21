/**
 * 排班表功能模块
 * 负责排班的增删改查和界面展示
 */

class ScheduleModule {
    constructor() {
        this.currentEditSchedule = null;
        this.init();
    }

    /**
     * 初始化模块
     */
    init() {
        this.bindEvents();
        this.initDefaultValues();
        this.renderTodaySchedule();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        const addScheduleBtn = document.getElementById('addScheduleBtn');
        const viewScheduleBtn = document.getElementById('viewScheduleBtn');
        const viewWeeklyBtn = document.getElementById('viewWeeklyBtn');
        const scheduleForm = document.getElementById('scheduleForm');
        const shiftType = document.getElementById('shiftType');
        const modalCloseButtons = document.querySelectorAll('#scheduleModal .modal-close');
        const scheduleModal = document.getElementById('scheduleModal');

        if (addScheduleBtn) {
            addScheduleBtn.addEventListener('click', () => this.openAddScheduleModal());
        }

        if (viewScheduleBtn) {
            viewScheduleBtn.addEventListener('click', () => this.viewSelectedDateSchedule());
        }

        if (viewWeeklyBtn) {
            viewWeeklyBtn.addEventListener('click', () => this.viewWeeklySchedule());
        }

        if (scheduleForm) {
            scheduleForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        if (shiftType) {
            shiftType.addEventListener('change', (e) => this.handleShiftTypeChange(e));
        }

        if (modalCloseButtons) {
            modalCloseButtons.forEach(btn => {
                btn.addEventListener('click', () => this.closeModal());
            });
        }

        if (scheduleModal) {
            scheduleModal.addEventListener('click', (e) => {
                if (e.target === scheduleModal) {
                    this.closeModal();
                }
            });
        }
    }

    /**
     * 初始化默认值
     */
    initDefaultValues() {
        const today = DateUtils.getToday();
        UIUtils.setInputValue('scheduleDate', today);
        UIUtils.setInputValue('reportDate', today);
        UIUtils.setInputValue('modalDate', today);
    }

    /**
     * 打开添加排班模态框
     */
    openAddScheduleModal() {
        this.currentEditSchedule = null;
        UIUtils.setText('modalTitle', '添加排班');
        UIUtils.setInputValue('modalDate', DateUtils.getToday());
        UIUtils.setInputValue('shiftType', 'morning');
        UIUtils.setInputValue('scheduleNote', '');
        UIUtils.setInputValue('customStartTime', '');
        UIUtils.setInputValue('customEndTime', '');
        UIUtils.setVisible('customShiftGroup', false);
        UIUtils.showModal('scheduleModal');
    }

    /**
     * 打开编辑排班模态框
     * @param {Object} schedule - 排班对象
     */
    openEditScheduleModal(schedule) {
        this.currentEditSchedule = schedule;
        UIUtils.setText('modalTitle', '编辑排班');
        UIUtils.setInputValue('modalDate', schedule.date);
        UIUtils.setInputValue('shiftType', schedule.shiftType);
        UIUtils.setInputValue('scheduleNote', schedule.note || '');

        if (schedule.shiftType === 'custom') {
            UIUtils.setInputValue('customStartTime', schedule.startTime);
            UIUtils.setInputValue('customEndTime', schedule.endTime);
            UIUtils.setVisible('customShiftGroup', true);
        } else {
            UIUtils.setVisible('customShiftGroup', false);
        }

        UIUtils.showModal('scheduleModal');
    }

    /**
     * 关闭模态框
     */
    closeModal() {
        UIUtils.hideModal('scheduleModal');
        this.currentEditSchedule = null;
    }

    /**
     * 处理班次类型变更
     * @param {Event} e - 事件对象
     */
    handleShiftTypeChange(e) {
        const shiftType = e.target.value;
        const customShiftGroup = document.getElementById('customShiftGroup');
        
        if (customShiftGroup) {
            customShiftGroup.style.display = shiftType === 'custom' ? 'block' : 'none';
        }
    }

    /**
     * 处理表单提交
     * @param {Event} e - 事件对象
     */
    handleFormSubmit(e) {
        e.preventDefault();

        const date = UIUtils.getInputValue('modalDate');
        const shiftType = UIUtils.getInputValue('shiftType');
        const note = UIUtils.getInputValue('scheduleNote');

        if (!date) {
            UIUtils.showToast('请选择日期', 'error');
            return;
        }

        let startTime, endTime;
        
        if (shiftType === 'custom') {
            startTime = UIUtils.getInputValue('customStartTime');
            endTime = UIUtils.getInputValue('customEndTime');
            
            if (!startTime || !endTime) {
                UIUtils.showToast('请填写自定义时间', 'error');
                return;
            }
        } else {
            const shiftInfo = SHIFT_TYPES[shiftType];
            startTime = shiftInfo.startTime;
            endTime = shiftInfo.endTime;
        }

        const schedule = {
            date: date,
            shiftType: shiftType,
            startTime: startTime,
            endTime: endTime,
            note: note || null,
            updatedAt: new Date().toISOString()
        };

        if (this.currentEditSchedule && this.currentEditSchedule.id) {
            schedule.id = this.currentEditSchedule.id;
            schedule.createdAt = this.currentEditSchedule.createdAt;
        }

        const savedSchedule = ScheduleManager.saveSchedule(schedule);
        
        if (savedSchedule) {
            UIUtils.showToast(this.currentEditSchedule ? '排班更新成功' : '排班添加成功', 'success');
            this.closeModal();
            this.refreshCurrentView();
        } else {
            UIUtils.showToast('保存失败，请重试', 'error');
        }
    }

    /**
     * 查看指定日期的排班
     */
    viewSelectedDateSchedule() {
        const date = UIUtils.getInputValue('scheduleDate');
        
        if (!date) {
            UIUtils.showToast('请选择日期', 'warning');
            return;
        }

        const schedule = ScheduleManager.getScheduleByDate(date);
        const dateObj = new Date(date);
        const dayOfWeek = DateUtils.getDayOfWeek(dateObj);
        
        UIUtils.setText('scheduleTitle', `${date} ${dayOfWeek} 排班`);

        if (schedule) {
            this.renderScheduleList([schedule]);
        } else {
            this.renderEmptyList('该日期暂无排班');
        }
    }

    /**
     * 查看本周排班
     */
    viewWeeklySchedule() {
        const weekStart = DateUtils.getWeekStart();
        const weekEnd = DateUtils.getWeekEnd();
        
        const schedules = ScheduleManager.getSchedulesByDateRange(weekStart, weekEnd);
        
        UIUtils.setText('scheduleTitle', `本周排班 (${weekStart} ~ ${weekEnd})`);

        if (schedules.length > 0) {
            this.renderScheduleList(schedules);
        } else {
            this.renderEmptyList('本周暂无排班');
        }
    }

    /**
     * 渲染今日排班
     */
    renderTodaySchedule() {
        const today = DateUtils.getToday();
        const schedule = ScheduleManager.getScheduleByDate(today);
        const dayOfWeek = DateUtils.getDayOfWeek();
        
        UIUtils.setText('scheduleTitle', `今日排班 (${today} ${dayOfWeek})`);

        if (schedule) {
            this.renderScheduleList([schedule]);
        } else {
            this.renderEmptyList('今日暂无排班');
        }
    }

    /**
     * 刷新当前视图
     */
    refreshCurrentView() {
        this.renderTodaySchedule();
    }

    /**
     * 渲染排班列表
     * @param {Array} schedules - 排班数组
     */
    renderScheduleList(schedules) {
        const scheduleList = document.getElementById('scheduleList');
        
        if (!scheduleList) return;

        if (schedules.length === 0) {
            this.renderEmptyList('暂无排班记录');
            return;
        }

        let html = '';
        schedules.forEach(schedule => {
            const shiftInfo = this.getShiftDisplayInfo(schedule);
            const isToday = DateUtils.isToday(schedule.date);
            const dayOfWeek = DateUtils.getDayOfWeekShort(schedule.date);
            
            html += `
                <div class="schedule-item ${isToday ? 'schedule-item-today' : ''}" data-date="${schedule.date}">
                    <div class="schedule-info">
                        <div class="schedule-date">
                            ${schedule.date} 
                            <span class="schedule-day">${dayOfWeek}</span>
                            ${isToday ? '<span class="today-badge">今天</span>' : ''}
                        </div>
                        <div class="schedule-shift">${shiftInfo.name}</div>
                        <div class="schedule-time">${shiftInfo.description}</div>
                        ${schedule.note ? `<div class="schedule-note">备注：${schedule.note}</div>` : ''}
                    </div>
                    <div class="schedule-actions">
                        <button class="btn btn-small btn-secondary" 
                                onclick="scheduleModule.openEditScheduleModal(${JSON.stringify(schedule).replace(/"/g, '&quot;')})">
                            编辑
                        </button>
                        <button class="btn btn-small btn-danger" 
                                onclick="scheduleModule.deleteSchedule('${schedule.date}')">
                            删除
                        </button>
                    </div>
                </div>
            `;
        });

        scheduleList.innerHTML = html;
    }

    /**
     * 渲染空列表
     * @param {string} message - 提示消息
     */
    renderEmptyList(message) {
        const scheduleList = document.getElementById('scheduleList');
        
        if (scheduleList) {
            scheduleList.innerHTML = `<p class="no-data">${message}</p>`;
        }
    }

    /**
     * 获取班次显示信息
     * @param {Object} schedule - 排班对象
     * @returns {Object} 显示信息对象
     */
    getShiftDisplayInfo(schedule) {
        if (schedule.shiftType === 'custom') {
            return {
                name: '自定义班次',
                description: `${schedule.startTime} - ${schedule.endTime}`
            };
        }
        
        const shift = SHIFT_TYPES[schedule.shiftType];
        return shift ? {
            name: shift.name,
            description: shift.description
        } : {
            name: '未知班次',
            description: `${schedule.startTime} - ${schedule.endTime}`
        };
    }

    /**
     * 删除排班
     * @param {string} date - 日期
     */
    async deleteSchedule(date) {
        const confirmed = await UIUtils.showConfirm(`确定要删除 ${date} 的排班吗？`);
        
        if (confirmed) {
            const success = ScheduleManager.deleteScheduleByDate(date);
            
            if (success) {
                UIUtils.showToast('排班删除成功', 'success');
                this.refreshCurrentView();
            } else {
                UIUtils.showToast('删除失败，请重试', 'error');
            }
        }
    }
}

// 初始化排班模块
document.addEventListener('DOMContentLoaded', () => {
    window.scheduleModule = new ScheduleModule();
});

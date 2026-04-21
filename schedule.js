/**
 * 排班表功能模块
 * 负责排班的增删改查和界面展示（月视图列表样式）
 */

class ScheduleModule {
    constructor() {
        this.currentEditSchedule = null;
        this.currentMonth = null;
        this.init();
    }

    /**
     * 初始化模块
     */
    init() {
        this.bindEvents();
        this.initDefaultValues();
        this.refreshShiftOptions();
        this.renderCurrentMonthSchedule();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        const addScheduleBtn = document.getElementById('addScheduleBtn');
        const viewMonthlyScheduleBtn = document.getElementById('viewMonthlyScheduleBtn');
        const viewCurrentMonthBtn = document.getElementById('viewCurrentMonthBtn');
        const scheduleForm = document.getElementById('scheduleForm');
        const modalCloseButtons = document.querySelectorAll('#scheduleModal .modal-close');
        const scheduleModal = document.getElementById('scheduleModal');

        if (addScheduleBtn) {
            addScheduleBtn.addEventListener('click', () => this.openAddScheduleModal());
        }

        if (viewMonthlyScheduleBtn) {
            viewMonthlyScheduleBtn.addEventListener('click', () => this.viewSelectedMonthSchedule());
        }

        if (viewCurrentMonthBtn) {
            viewCurrentMonthBtn.addEventListener('click', () => this.renderCurrentMonthSchedule());
        }

        if (scheduleForm) {
            scheduleForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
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
        const [year, month] = today.split('-');
        const currentMonth = `${year}-${month}`;
        
        UIUtils.setInputValue('scheduleMonth', currentMonth);
        UIUtils.setInputValue('reportDate', today);
        UIUtils.setInputValue('modalDate', today);
        this.currentMonth = currentMonth;
    }

    /**
     * 刷新班次下拉选项
     */
    refreshShiftOptions() {
        const shiftSelect = document.getElementById('shiftType');
        if (!shiftSelect) return;

        const shifts = ShiftManager.getAvailableShifts();
        
        let html = '<option value="">请选择班次</option>';
        shifts.forEach(shift => {
            html += `<option value="${shift.id}">${shift.name} (${shift.startTime}-${shift.endTime})</option>`;
        });

        shiftSelect.innerHTML = html;
    }

    /**
     * 打开添加排班模态框
     */
    openAddScheduleModal() {
        this.currentEditSchedule = null;
        UIUtils.setText('modalTitle', '添加排班');
        UIUtils.setInputValue('modalDate', DateUtils.getToday());
        UIUtils.setInputValue('shiftType', '');
        UIUtils.setInputValue('scheduleNote', '');
        this.refreshShiftOptions();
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
        this.refreshShiftOptions();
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

        if (!shiftType) {
            UIUtils.showToast('请选择班次', 'error');
            return;
        }

        const shiftInfo = ShiftManager.getShiftInfo(shiftType);
        
        if (!shiftInfo || !shiftInfo.startTime || !shiftInfo.endTime) {
            UIUtils.showToast('班次信息无效', 'error');
            return;
        }

        const schedule = {
            date: date,
            shiftType: shiftType,
            startTime: shiftInfo.startTime,
            endTime: shiftInfo.endTime,
            shiftName: shiftInfo.name,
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
     * 查看选择月份的排班
     */
    viewSelectedMonthSchedule() {
        const month = UIUtils.getInputValue('scheduleMonth');
        
        if (!month) {
            UIUtils.showToast('请选择月份', 'warning');
            return;
        }

        this.currentMonth = month;
        this.renderMonthSchedule(month);
    }

    /**
     * 渲染本月排班
     */
    renderCurrentMonthSchedule() {
        const today = DateUtils.getToday();
        const [year, month] = today.split('-');
        const currentMonth = `${year}-${month}`;
        
        UIUtils.setInputValue('scheduleMonth', currentMonth);
        this.currentMonth = currentMonth;
        this.renderMonthSchedule(currentMonth);
    }

    /**
     * 渲染指定月份的排班
     * @param {string} month - 月份 (YYYY-MM)
     */
    renderMonthSchedule(month) {
        const [year, monthNum] = month.split('-').map(Number);
        const startDate = `${year}-${String(monthNum).padStart(2, '0')}-01`;
        
        const lastDay = new Date(year, monthNum, 0).getDate();
        const endDate = `${year}-${String(monthNum).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
        
        UIUtils.setText('scheduleTitle', `${year}年${monthNum}月排班 (${startDate} ~ ${endDate})`);

        const schedules = ScheduleManager.getSchedulesByDateRange(startDate, endDate);

        if (schedules.length > 0) {
            this.renderScheduleList(schedules);
        } else {
            this.renderEmptyList('本月暂无排班记录');
        }
    }

    /**
     * 刷新当前视图
     */
    refreshCurrentView() {
        if (this.currentMonth) {
            this.renderMonthSchedule(this.currentMonth);
        } else {
            this.renderCurrentMonthSchedule();
        }
    }

    /**
     * 渲染排班列表（月视图列表样式）
     * @param {Array} schedules - 排班数组
     */
    renderScheduleList(schedules) {
        const scheduleList = document.getElementById('scheduleList');
        
        if (!scheduleList) return;

        if (schedules.length === 0) {
            this.renderEmptyList('暂无排班记录');
            return;
        }

        schedules.sort((a, b) => a.date.localeCompare(b.date));

        const groupedSchedules = this.groupByWeek(schedules);

        let html = '';
        
        for (const [weekRange, weekSchedules] of Object.entries(groupedSchedules)) {
            html += `
                <div class="week-group">
                    <div class="week-header">
                        <span class="week-range">${weekRange}</span>
                        <span class="week-count">${weekSchedules.length} 个排班</span>
                    </div>
                    <div class="week-schedules">
            `;

            weekSchedules.forEach(schedule => {
                const shiftInfo = this.getShiftDisplayInfo(schedule);
                const isToday = DateUtils.isToday(schedule.date);
                const dayOfWeek = DateUtils.getDayOfWeekShort(schedule.date);
                
                html += `
                    <div class="schedule-item ${isToday ? 'schedule-item-today' : ''}" data-date="${schedule.date}">
                        <div class="schedule-date-section">
                            <div class="schedule-day-number">${schedule.date.split('-')[2]}</div>
                            <div class="schedule-day-name">${dayOfWeek}</div>
                            ${isToday ? '<div class="today-indicator">今天</div>' : ''}
                        </div>
                        <div class="schedule-info-section">
                            <div class="schedule-shift-name">${shiftInfo.name}</div>
                            <div class="schedule-shift-time">${shiftInfo.description}</div>
                            ${schedule.note ? `<div class="schedule-note">备注：${schedule.note}</div>` : ''}
                        </div>
                        <div class="schedule-actions-section">
                            <button class="btn btn-small btn-secondary" 
                                    onclick="scheduleModule.openEditScheduleModal(${this.escapeJsonForHtml(schedule)})">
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

            html += `
                    </div>
                </div>
            `;
        }

        scheduleList.innerHTML = html;
    }

    /**
     * 按周分组排班
     * @param {Array} schedules - 排班数组
     * @returns {Object} 按周分组的排班
     */
    groupByWeek(schedules) {
        const groups = {};
        
        schedules.forEach(schedule => {
            const date = new Date(schedule.date);
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1));
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            
            const weekStartStr = DateUtils.format(weekStart);
            const weekEndStr = DateUtils.format(weekEnd);
            const weekKey = `${weekStartStr} ~ ${weekEndStr}`;
            
            if (!groups[weekKey]) {
                groups[weekKey] = [];
            }
            groups[weekKey].push(schedule);
        });

        return groups;
    }

    /**
     * 转义JSON用于HTML属性
     * @param {Object} obj - 对象
     * @returns {string} 转义后的字符串
     */
    escapeJsonForHtml(obj) {
        return JSON.stringify(obj).replace(/"/g, '&quot;');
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
        if (schedule.shiftName) {
            return {
                name: schedule.shiftName,
                description: `${schedule.startTime} - ${schedule.endTime}`
            };
        }

        const shiftInfo = ShiftManager.getShiftInfo(schedule.shiftType);
        return shiftInfo ? {
            name: shiftInfo.name,
            description: shiftInfo.description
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

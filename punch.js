/**
 * 考勤打卡功能模块
 * 负责上班打卡、下班打卡和打卡记录展示
 */

class PunchModule {
    constructor() {
        this.timeUpdateInterval = null;
        this.init();
    }

    /**
     * 初始化模块
     */
    init() {
        this.bindEvents();
        this.startTimeUpdate();
        this.updatePunchStatus();
        this.renderTodayPunches();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        const punchInBtn = document.getElementById('punchInBtn');
        const punchOutBtn = document.getElementById('punchOutBtn');

        if (punchInBtn) {
            punchInBtn.addEventListener('click', () => this.handlePunchIn());
        }

        if (punchOutBtn) {
            punchOutBtn.addEventListener('click', () => this.handlePunchOut());
        }
    }

    /**
     * 开始实时时间更新
     */
    startTimeUpdate() {
        this.updateCurrentTime();
        this.timeUpdateInterval = setInterval(() => {
            this.updateCurrentTime();
        }, 1000);
    }

    /**
     * 更新当前时间显示
     */
    updateCurrentTime() {
        const now = new Date();
        const dateStr = DateUtils.format(now, 'YYYY年MM月DD日');
        const dayOfWeek = DateUtils.getDayOfWeek(now);
        const timeStr = DateUtils.format(now, 'HH:mm:ss');

        UIUtils.setText('currentDate', `${dateStr} ${dayOfWeek}`);
        UIUtils.setText('currentTime', timeStr);
    }

    /**
     * 更新打卡状态
     */
    updatePunchStatus() {
        const today = DateUtils.getToday();
        const schedule = ScheduleManager.getScheduleByDate(today);

        if (schedule) {
            const shiftInfo = this.getShiftDisplayInfo(schedule);
            UIUtils.setText('todayShift', shiftInfo.name);
            UIUtils.setText('startTime', schedule.startTime);
            UIUtils.setText('endTime', schedule.endTime);
        } else {
            UIUtils.setText('todayShift', '无排班');
            UIUtils.setText('startTime', '--:--');
            UIUtils.setText('endTime', '--:--');
        }

        const punchIn = PunchManager.getTodayPunch('punchIn');
        const punchOut = PunchManager.getTodayPunch('punchOut');

        if (punchIn) {
            const statusClass = getStatusClass(punchIn.status);
            const statusText = getStatusText(punchIn.status);
            UIUtils.setText('punchInStatus', `${punchIn.time} (${statusText})`);
            
            const punchInStatus = document.getElementById('punchInStatus');
            if (punchInStatus) {
                punchInStatus.className = `status-value ${statusClass}`;
            }
            UIUtils.setDisabled('punchInBtn', true);
        } else {
            UIUtils.setText('punchInStatus', '未打卡');
            
            const punchInStatus = document.getElementById('punchInStatus');
            if (punchInStatus) {
                punchInStatus.className = 'status-value status-pending';
            }
            UIUtils.setDisabled('punchInBtn', false);
        }

        if (punchOut) {
            const statusClass = getStatusClass(punchOut.status);
            const statusText = getStatusText(punchOut.status);
            UIUtils.setText('punchOutStatus', `${punchOut.time} (${statusText})`);
            
            const punchOutStatus = document.getElementById('punchOutStatus');
            if (punchOutStatus) {
                punchOutStatus.className = `status-value ${statusClass}`;
            }
            UIUtils.setDisabled('punchOutBtn', true);
        } else {
            UIUtils.setText('punchOutStatus', '未打卡');
            
            const punchOutStatus = document.getElementById('punchOutStatus');
            if (punchOutStatus) {
                punchOutStatus.className = 'status-value status-pending';
            }
            
            const hasPunchIn = PunchManager.hasTodayPunch('punchIn');
            UIUtils.setDisabled('punchOutBtn', !hasPunchIn);
        }
    }

    /**
     * 处理上班打卡
     */
    async handlePunchIn() {
        const today = DateUtils.getToday();
        const schedule = ScheduleManager.getScheduleByDate(today);

        if (!schedule) {
            const confirmed = await UIUtils.showConfirm(
                '今日没有排班记录，是否继续打卡？\n\n提示：建议先在"排班表"中设置今日排班后再打卡。'
            );
            if (!confirmed) return;
        }

        if (PunchManager.hasTodayPunch('punchIn')) {
            UIUtils.showToast('今日已打过上班卡', 'warning');
            return;
        }

        const punch = PunchManager.addPunch('punchIn', schedule);
        
        if (punch) {
            let message = `上班打卡成功！时间：${punch.time}`;
            if (punch.status === 'late') {
                message += ' (迟到)';
                UIUtils.showToast(message, 'warning');
            } else {
                UIUtils.showToast(message, 'success');
            }
            
            this.updatePunchStatus();
            this.renderTodayPunches();
            this.updateTodayReport();
        } else {
            UIUtils.showToast('打卡失败，请重试', 'error');
        }
    }

    /**
     * 处理下班打卡
     */
    async handlePunchOut() {
        const today = DateUtils.getToday();
        const schedule = ScheduleManager.getScheduleByDate(today);

        if (!PunchManager.hasTodayPunch('punchIn')) {
            UIUtils.showToast('请先进行上班打卡', 'warning');
            return;
        }

        if (PunchManager.hasTodayPunch('punchOut')) {
            UIUtils.showToast('今日已打过下班卡', 'warning');
            return;
        }

        const punch = PunchManager.addPunch('punchOut', schedule);
        
        if (punch) {
            let message = `下班打卡成功！时间：${punch.time}`;
            if (punch.status === 'early') {
                message += ' (早退)';
                UIUtils.showToast(message, 'warning');
            } else {
                UIUtils.showToast(message, 'success');
            }
            
            this.updatePunchStatus();
            this.renderTodayPunches();
            this.updateTodayReport();
        } else {
            UIUtils.showToast('打卡失败，请重试', 'error');
        }
    }

    /**
     * 渲染今日打卡记录
     */
    renderTodayPunches() {
        const today = DateUtils.getToday();
        const punches = PunchManager.getPunchesByDate(today);
        const punchesList = document.getElementById('todayPunchesList');

        if (!punchesList) return;

        if (punches.length === 0) {
            punchesList.innerHTML = '<p class="no-data">今日暂无打卡记录</p>';
            return;
        }

        let html = '';
        punches.forEach(punch => {
            const typeText = punch.type === 'punchIn' ? '上班打卡' : '下班打卡';
            const statusClass = punch.status === 'normal' ? 'normal' : 
                                punch.status === 'late' ? 'late' : 'early';
            const statusText = getStatusText(punch.status);
            
            html += `
                <div class="punch-item ${punch.type}">
                    <div class="punch-type">${typeText}</div>
                    <div class="punch-time-detail">${punch.time}</div>
                    <div class="punch-status-detail ${statusClass}">${statusText}</div>
                </div>
            `;
        });

        punchesList.innerHTML = html;
    }

    /**
     * 更新今日日报
     */
    updateTodayReport() {
        const today = DateUtils.getToday();
        ReportManager.generateDailyReport(today);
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
     * 刷新打卡模块
     */
    refresh() {
        this.updatePunchStatus();
        this.renderTodayPunches();
    }
}

// 初始化打卡模块
document.addEventListener('DOMContentLoaded', () => {
    window.punchModule = new PunchModule();
});

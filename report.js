/**
 * 考勤日报功能模块
 * 负责查看每日、每周、每月的考勤统计和明细
 */

class ReportModule {
    constructor() {
        this.init();
    }

    /**
     * 初始化模块
     */
    init() {
        this.bindEvents();
        this.renderTodayReport();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        const viewReportBtn = document.getElementById('viewReportBtn');
        const viewWeeklyReportBtn = document.getElementById('viewWeeklyReportBtn');
        const viewMonthlyReportBtn = document.getElementById('viewMonthlyReportBtn');

        if (viewReportBtn) {
            viewReportBtn.addEventListener('click', () => this.viewSelectedDateReport());
        }

        if (viewWeeklyReportBtn) {
            viewWeeklyReportBtn.addEventListener('click', () => this.viewWeeklyReport());
        }

        if (viewMonthlyReportBtn) {
            viewMonthlyReportBtn.addEventListener('click', () => this.viewMonthlyReport());
        }
    }

    /**
     * 渲染今日日报
     */
    renderTodayReport() {
        const today = DateUtils.getToday();
        const dayOfWeek = DateUtils.getDayOfWeek();
        
        UIUtils.setText('reportTitle', `今日考勤统计 (${today} ${dayOfWeek})`);

        ReportManager.generateDailyReport(today);
        const report = ReportManager.getReportByDate(today);

        this.renderStatistics([today], [today]);
        this.renderReportDetails([today], [today]);
    }

    /**
     * 查看指定日期的日报
     */
    viewSelectedDateReport() {
        const date = UIUtils.getInputValue('reportDate');
        
        if (!date) {
            UIUtils.showToast('请选择日期', 'warning');
            return;
        }

        const dayOfWeek = DateUtils.getDayOfWeek(date);
        
        UIUtils.setText('reportTitle', `考勤统计 (${date} ${dayOfWeek})`);

        ReportManager.generateDailyReport(date);
        this.renderStatistics([date], [date]);
        this.renderReportDetails([date], [date]);
    }

    /**
     * 查看本周日报
     */
    viewWeeklyReport() {
        const weekStart = DateUtils.getWeekStart();
        const weekEnd = DateUtils.getWeekEnd();
        
        UIUtils.setText('reportTitle', `本周考勤统计 (${weekStart} ~ ${weekEnd})`);

        this.generateReportsForDateRange(weekStart, weekEnd);
        this.renderStatistics(weekStart, weekEnd);
        this.renderReportDetails(weekStart, weekEnd);
    }

    /**
     * 查看本月日报
     */
    viewMonthlyReport() {
        const monthStart = DateUtils.getMonthStart();
        const monthEnd = DateUtils.getMonthEnd();
        
        UIUtils.setText('reportTitle', `本月考勤统计 (${monthStart} ~ ${monthEnd})`);

        this.generateReportsForDateRange(monthStart, monthEnd);
        this.renderStatistics(monthStart, monthEnd);
        this.renderReportDetails(monthStart, monthEnd);
    }

    /**
     * 生成日期范围内的所有日报
     * @param {string} startDate - 开始日期
     * @param {string} endDate - 结束日期
     */
    generateReportsForDateRange(startDate, endDate) {
        const dates = DateUtils.getDatesInRange(startDate, endDate);
        dates.forEach(date => {
            ReportManager.generateDailyReport(date);
        });
    }

    /**
     * 渲染统计数据
     * @param {string} startDate - 开始日期
     * @param {string} endDate - 结束日期
     */
    renderStatistics(startDate, endDate) {
        const stats = ReportManager.generateStatistics(startDate, endDate);

        UIUtils.setText('totalDays', stats.totalDays);
        UIUtils.setText('attendedDays', stats.attendedDays);
        UIUtils.setText('lateCount', stats.lateCount);
        UIUtils.setText('earlyLeaveCount', stats.earlyLeaveCount);
        UIUtils.setText('absentDays', stats.absentDays);
        UIUtils.setText('attendanceRate', `${stats.attendanceRate}%`);
    }

    /**
     * 渲染考勤明细
     * @param {string} startDate - 开始日期
     * @param {string} endDate - 结束日期
     */
    renderReportDetails(startDate, endDate) {
        const reports = ReportManager.getReportsByDateRange(startDate, endDate);
        const reportList = document.getElementById('reportList');

        if (!reportList) return;

        if (reports.length === 0) {
            reportList.innerHTML = '<p class="no-data">暂无考勤记录</p>';
            return;
        }

        let html = '';
        reports.forEach(report => {
            const dayOfWeek = DateUtils.getDayOfWeekShort(report.date);
            const isToday = DateUtils.isToday(report.date);
            const statusInfo = this.getReportStatusInfo(report);
            const shiftInfo = this.getShiftInfo(report);

            html += `
                <div class="report-item ${isToday ? 'report-item-today' : ''}">
                    <div class="report-info">
                        <div class="report-date">
                            ${report.date} 
                            <span class="report-day">${dayOfWeek}</span>
                            ${isToday ? '<span class="today-badge">今天</span>' : ''}
                        </div>
                        <div class="report-status">
                            <span class="status-tag ${statusInfo.class}">${statusInfo.text}</span>
                            ${shiftInfo ? `<span class="shift-info">${shiftInfo}</span>` : ''}
                        </div>
                        ${this.renderPunchDetails(report)}
                        ${report.workHours > 0 ? `<div class="report-time">工作时长：${TimeUtils.formatWorkHours(report.workHours)}</div>` : ''}
                    </div>
                </div>
            `;
        });

        reportList.innerHTML = html;
    }

    /**
     * 获取报表状态信息
     * @param {Object} report - 报表对象
     * @returns {Object} 状态信息对象
     */
    getReportStatusInfo(report) {
        if (!report.schedule) {
            return {
                text: '无排班',
                class: 'holiday'
            };
        }

        const status = report.status;
        
        let text, statusClass;

        switch (status) {
            case 'normal':
                text = '正常';
                statusClass = 'normal';
                break;
            case 'late':
                text = '迟到';
                statusClass = 'late';
                break;
            case 'early':
                text = '早退';
                statusClass = 'early';
                break;
            case 'late_early':
                text = '迟到早退';
                statusClass = 'late';
                break;
            case 'absent':
                text = '缺勤';
                statusClass = 'absent';
                break;
            case 'no_schedule':
                text = '无排班';
                statusClass = 'holiday';
                break;
            default:
                text = status;
                statusClass = 'normal';
        }

        return { text, class: statusClass };
    }

    /**
     * 获取班次信息
     * @param {Object} report - 报表对象
     * @returns {string|null} 班次信息字符串
     */
    getShiftInfo(report) {
        if (!report.schedule) return null;

        const schedule = report.schedule;
        let shiftName = '';

        if (schedule.shiftName) {
            shiftName = schedule.shiftName;
        } else {
            const shiftInfo = ShiftManager.getShiftInfo(schedule.shiftType);
            shiftName = shiftInfo ? shiftInfo.name : '未知';
        }

        return `${shiftName} (${schedule.startTime} - ${schedule.endTime})`;
    }

    /**
     * 渲染打卡详情
     * @param {Object} report - 报表对象
     * @returns {string} HTML字符串
     */
    renderPunchDetails(report) {
        let html = '<div class="report-time">';
        let hasDetails = false;

        if (report.punchIn) {
            const statusText = report.punchIn.status === 'normal' ? '' : ` (${getStatusText(report.punchIn.status)})`;
            html += `<span>上班：${report.punchIn.time}${statusText}</span>`;
            hasDetails = true;
        } else if (report.schedule) {
            html += '<span>上班：未打卡</span>';
            hasDetails = true;
        }

        if (report.punchOut) {
            const statusText = report.punchOut.status === 'normal' ? '' : ` (${getStatusText(report.punchOut.status)})`;
            html += `<span>下班：${report.punchOut.time}${statusText}</span>`;
            hasDetails = true;
        } else if (report.schedule) {
            html += '<span>下班：未打卡</span>';
            hasDetails = true;
        }

        html += '</div>';

        return hasDetails ? html : '';
    }

    /**
     * 刷新报表模块
     */
    refresh() {
        this.renderTodayReport();
    }
}

// 初始化报表模块
document.addEventListener('DOMContentLoaded', () => {
    window.reportModule = new ReportModule();
});

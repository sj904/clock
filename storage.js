/**
 * 存储管理模块
 * 包含所有数据模型和本地存储操作
 */

/**
 * 存储键名常量
 */
const STORAGE_KEYS = {
    SCHEDULES: 'attendance_schedules',
    PUNCHES: 'attendance_punches',
    DAILY_REPORTS: 'attendance_daily_reports',
    SHIFTS: 'attendance_shifts',
    DEFAULT_SHIFTS_OVERRIDE: 'attendance_default_shifts_override'
};

/**
 * 班次类型定义
 * 包含预定义的班次时间和显示名称
 */
const SHIFT_TYPES = {
    morning: {
        name: '早班',
        startTime: '08:00',
        endTime: '17:00',
        description: '08:00-17:00'
    },
    midday: {
        name: '中班',
        startTime: '09:00',
        endTime: '18:00',
        description: '09:00-18:00'
    },
    afternoon: {
        name: '晚班',
        startTime: '14:00',
        endTime: '23:00',
        description: '14:00-23:00'
    },
    night: {
        name: '夜班',
        startTime: '22:00',
        endTime: '07:00',
        description: '22:00-07:00 (次日)'
    },
    custom: {
        name: '自定义',
        startTime: null,
        endTime: null,
        description: '自定义时间'
    }
};

/**
 * 存储管理类
 * 提供通用的 localStorage 操作方法
 */
class StorageManager {
    /**
     * 获取指定键的数据
     * @param {string} key - 存储键名
     * @param {*} defaultValue - 不存在时的默认值
     * @returns {*} 存储的数据或默认值
     */
    static get(key, defaultValue = []) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error(`读取存储数据失败 [${key}]:`, error);
            return defaultValue;
        }
    }

    /**
     * 保存数据到指定键
     * @param {string} key - 存储键名
     * @param {*} data - 要保存的数据
     * @returns {boolean} 是否保存成功
     */
    static set(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`保存数据失败 [${key}]:`, error);
            return false;
        }
    }

    /**
     * 删除指定键的数据
     * @param {string} key - 存储键名
     */
    static remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error(`删除数据失败 [${key}]:`, error);
        }
    }

    /**
     * 清空所有考勤相关数据
     */
    static clearAll() {
        Object.values(STORAGE_KEYS).forEach(key => this.remove(key));
    }
}

/**
 * 排班管理类
 * 负责排班数据的管理和操作
 */
class ScheduleManager {
    /**
     * 获取所有排班数据
     * @returns {Array} 排班数据数组
     */
    static getAllSchedules() {
        return StorageManager.get(STORAGE_KEYS.SCHEDULES, []);
    }

    /**
     * 根据日期获取排班
     * @param {string} date - 日期字符串(YYYY-MM-DD)
     * @returns {Object|null} 排班对象或null
     */
    static getScheduleByDate(date) {
        const schedules = this.getAllSchedules();
        return schedules.find(s => s.date === date) || null;
    }

    /**
     * 获取日期范围内的排班
     * @param {string} startDate - 开始日期
     * @param {string} endDate - 结束日期
     * @returns {Array} 排班数据数组
     */
    static getSchedulesByDateRange(startDate, endDate) {
        const schedules = this.getAllSchedules();
        return schedules.filter(s => s.date >= startDate && s.date <= endDate)
                         .sort((a, b) => a.date.localeCompare(b.date));
    }

    /**
     * 保存排班（新增或更新）
     * @param {Object} schedule - 排班对象
     * @returns {Object} 保存后的排班对象
     */
    static saveSchedule(schedule) {
        const schedules = this.getAllSchedules();
        const existingIndex = schedules.findIndex(s => s.date === schedule.date);
        
        if (existingIndex >= 0) {
            schedules[existingIndex] = { ...schedules[existingIndex], ...schedule };
        } else {
            schedule.id = this.generateId();
            schedule.createdAt = new Date().toISOString();
            schedules.push(schedule);
        }

        StorageManager.set(STORAGE_KEYS.SCHEDULES, schedules);
        return schedule;
    }

    /**
     * 删除指定日期的排班
     * @param {string} date - 日期字符串
     * @returns {boolean} 是否删除成功
     */
    static deleteScheduleByDate(date) {
        const schedules = this.getAllSchedules();
        const newSchedules = schedules.filter(s => s.date !== date);

        if (newSchedules.length === schedules.length) {
            return false;
        }

        StorageManager.set(STORAGE_KEYS.SCHEDULES, newSchedules);
        return true;
    }

    /**
     * 根据ID删除排班
     * @param {string} id - 排班ID
     * @returns {boolean} 是否删除成功
     */
    static deleteScheduleById(id) {
        const schedules = this.getAllSchedules();
        const newSchedules = schedules.filter(s => s.id !== id);

        if (newSchedules.length === schedules.length) {
            return false;
        }

        StorageManager.set(STORAGE_KEYS.SCHEDULES, newSchedules);
        return true;
    }

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID字符串
     */
    static generateId() {
        return 'schedule_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 根据班次类型获取班次信息
     * @param {string} shiftType - 班次类型
     * @param {string} customStartTime - 自定义开始时间
     * @param {string} customEndTime - 自定义结束时间
     * @returns {Object} 班次信息对象
     */
    static getShiftInfo(shiftType, customStartTime = null, customEndTime = null) {
        const shift = SHIFT_TYPES[shiftType] || SHIFT_TYPES.custom;

        if (shiftType === 'custom') {
            return {
                name: shift.name,
                startTime: customStartTime,
                endTime: customEndTime,
                description: `${customStartTime}-${customEndTime}`
            };
        }

        return { ...shift };
    }
}

/**
 * 打卡记录管理类
 * 负责打卡记录的管理和操作
 */
class PunchManager {
    /**
     * 获取所有打卡记录
     * @returns {Array} 打卡记录数组
     */
    static getAllPunches() {
        return StorageManager.get(STORAGE_KEYS.PUNCHES, []);
    }

    /**
     * 获取指定日期的打卡记录
     * @param {string} date - 日期字符串(YYYY-MM-DD)
     * @returns {Array} 打卡记录数组
     */
    static getPunchesByDate(date) {
        const punches = this.getAllPunches();
        return punches.filter(p => p.date === date)
                      .sort((a, b) => a.time.localeCompare(b.time));
    }

    /**
     * 获取日期范围内的打卡记录
     * @param {string} startDate - 开始日期
     * @param {string} endDate - 结束日期
     * @returns {Array} 打卡记录数组
     */
    static getPunchesByDateRange(startDate, endDate) {
        const punches = this.getAllPunches();
        return punches.filter(p => p.date >= startDate && p.date <= endDate)
                      .sort((a, b) => {
                          const dateCompare = a.date.localeCompare(b.date);
                          if (dateCompare !== 0) return dateCompare;
                          return a.time.localeCompare(b.time);
                      });
    }

    /**
     * 添加打卡记录
     * @param {string} type - 打卡类型 ('punchIn' 或 'punchOut')
     * @param {Object} schedule - 当日排班信息
     * @returns {Object} 打卡记录对象
     */
    static addPunch(type, schedule = null) {
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const time = now.toTimeString().slice(0, 5);

        const punch = {
            id: this.generateId(),
            date: date,
            time: time,
            type: type,
            timestamp: now.getTime(),
            schedule: schedule ? {
                shiftType: schedule.shiftType,
                startTime: schedule.startTime,
                endTime: schedule.endTime
            } : null
        };

        if (schedule) {
            punch.status = this.calculatePunchStatus(type, time, schedule);
        }

        const punches = this.getAllPunches();
        punches.push(punch);
        StorageManager.set(STORAGE_KEYS.PUNCHES, punches);

        return punch;
    }

    /**
     * 计算打卡状态（迟到/早退/正常）
     * @param {string} type - 打卡类型
     * @param {string} punchTime - 打卡时间
     * @param {Object} schedule - 排班信息
     * @returns {string} 状态类型
     */
    static calculatePunchStatus(type, punchTime, schedule) {
        if (!schedule || !schedule.startTime || !schedule.endTime) {
            return 'normal';
        }

        const punchMinutes = this.timeToMinutes(punchTime);
        const startMinutes = this.timeToMinutes(schedule.startTime);
        const endMinutes = this.timeToMinutes(schedule.endTime);

        if (type === 'punchIn') {
            if (punchMinutes > startMinutes + 15) {
                return 'late';
            }
        } else if (type === 'punchOut') {
            if (punchMinutes < endMinutes - 15) {
                return 'early';
            }
        }

        return 'normal';
    }

    /**
     * 时间转换为分钟数
     * @param {string} time - 时间字符串 (HH:MM)
     * @returns {number} 分钟数
     */
    static timeToMinutes(time) {
        if (!time) return 0;
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    }

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID字符串
     */
    static generateId() {
        return 'punch_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}

/**
 * 日报管理类
 * 负责考勤日报数据的管理和操作
 */
class ReportManager {
    /**
     * 获取所有日报数据
     * @returns {Array} 日报数据数组
     */
    static getAllReports() {
        return StorageManager.get(STORAGE_KEYS.DAILY_REPORTS, []);
    }

    /**
     * 根据日期获取日报
     * @param {string} date - 日期字符串(YYYY-MM-DD)
     * @returns {Object|null} 日报对象或null
     */
    static getReportByDate(date) {
        const reports = this.getAllReports();
        return reports.find(r => r.date === date) || null;
    }

    /**
     * 获取日期范围内的日报
     * @param {string} startDate - 开始日期
     * @param {string} endDate - 结束日期
     * @returns {Array} 日报数据数组
     */
    static getReportsByDateRange(startDate, endDate) {
        const reports = this.getAllReports();
        return reports.filter(r => r.date >= startDate && r.date <= endDate)
                      .sort((a, b) => a.date.localeCompare(b.date));
    }

    /**
     * 生成日报（根据打卡记录）
     * @param {string} date - 日期字符串
     * @returns {Object} 日报对象
     */
    static generateReport(date) {
        const schedule = ScheduleManager.getScheduleByDate(date);
        const punches = PunchManager.getPunchesByDate(date);

        const report = {
            id: this.generateId(),
            date: date,
            schedule: schedule ? {
                shiftType: schedule.shiftType,
                startTime: schedule.startTime,
                endTime: schedule.endTime,
                shiftName: schedule.shiftName
            } : null,
            punches: punches,
            punchIn: null,
            punchOut: null,
            isLate: false,
            isEarly: false,
            workHours: 0,
            status: 'no_schedule',
            createdAt: new Date().toISOString()
        };

        if (!schedule) {
            report.status = 'no_schedule';
            return report;
        }

        const punchIn = punches.find(p => p.type === 'punchIn');
        const punchOut = punches.find(p => p.type === 'punchOut');

        if (punchIn) {
            report.punchIn = punchIn.time;
            report.isLate = punchIn.status === 'late';
        }

        if (punchOut) {
            report.punchOut = punchOut.time;
            report.isEarly = punchOut.status === 'early';
        }

        if (punchIn && punchOut) {
            report.workHours = PunchManager.calculateWorkHours(punchIn.time, punchOut.time);
        }

        report.status = this.determineReportStatus(schedule, punches);
        report.updatedAt = new Date().toISOString();

        return report;
    }

    /**
     * 确定日报状态
     * @param {Object} schedule - 排班信息
     * @param {Array} punches - 打卡记录
     * @returns {string} 状态类型
     */
    static determineReportStatus(schedule, punches) {
        if (!schedule) {
            return 'no_schedule';
        }

        const punchIn = punches.find(p => p.type === 'punchIn');
        const punchOut = punches.find(p => p.type === 'punchOut');

        if (!punchIn || !punchOut) {
            return 'absent';
        }

        let status = 'normal';

        if (punchIn.status === 'late') {
            status = 'late';
        }

        if (punchOut.status === 'early') {
            status = status === 'late' ? 'late_early' : 'early';
        }

        return status;
    }

    /**
     * 计算工作时长（小时）
     * @param {string} startTime - 开始时间
     * @param {string} endTime - 结束时间
     * @returns {number} 工作小时数
     */
    static calculateWorkHours(startTime, endTime) {
        if (!startTime || !endTime) return 0;

        const startMinutes = PunchManager.timeToMinutes(startTime);
        const endMinutes = PunchManager.timeToMinutes(endTime);

        let minutes = endMinutes - startMinutes;
        if (minutes < 0) {
            minutes += 24 * 60;
        }

        return Math.round((minutes / 60) * 100) / 100;
    }

    /**
     * 保存日报
     * @param {Object} report - 日报对象
     * @returns {Object} 保存后的日报对象
     */
    static saveReport(report) {
        const reports = this.getAllReports();
        const existingIndex = reports.findIndex(r => r.date === report.date);

        if (existingIndex >= 0) {
            reports[existingIndex] = { ...reports[existingIndex], ...report };
        } else {
            reports.push(report);
        }

        StorageManager.set(STORAGE_KEYS.DAILY_REPORTS, reports);
        return report;
    }

    /**
     * 生成日期范围的统计数据
     * @param {string} startDate - 开始日期
     * @param {string} endDate - 结束日期
     * @returns {Object} 统计数据对象
     */
    static generateStatistics(startDate, endDate) {
        const schedules = ScheduleManager.getSchedulesByDateRange(startDate, endDate);
        const reports = this.getReportsByDateRange(startDate, endDate);

        const stats = {
            totalDays: schedules.length,
            attendedDays: 0,
            lateCount: 0,
            earlyLeaveCount: 0,
            absentDays: 0,
            totalWorkHours: 0,
            attendanceRate: 0
        };

        schedules.forEach(schedule => {
            const report = reports.find(r => r.date === schedule.date);

            if (report) {
                if (report.punchIn && report.punchOut) {
                    stats.attendedDays++;
                } else {
                    stats.absentDays++;
                }

                if (report.isLate) {
                    stats.lateCount++;
                }

                if (report.isEarly) {
                    stats.earlyLeaveCount++;
                }

                if (report.workHours) {
                    stats.totalWorkHours += report.workHours;
                }
            } else {
                stats.absentDays++;
            }
        });

        if (stats.totalDays > 0) {
            stats.attendanceRate = Math.round((stats.attendedDays / stats.totalDays) * 100);
        }

        return stats;
    }

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID字符串
     */
    static generateId() {
        return 'report_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}

/**
 * 班次管理类
 * 负责班次的管理和操作，支持默认班次和自定义班次的统一管理
 */
class ShiftManager {
    /**
     * 获取默认班次定义
     * @returns {Array} 默认班次数组
     */
    static getDefaultShiftDefinitions() {
        return [
            {
                id: 'morning',
                name: '早班',
                startTime: '08:00',
                endTime: '17:00',
                description: '08:00-17:00',
                isDefault: true,
                isActive: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 'midday',
                name: '中班',
                startTime: '09:00',
                endTime: '18:00',
                description: '09:00-18:00',
                isDefault: true,
                isActive: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 'afternoon',
                name: '晚班',
                startTime: '14:00',
                endTime: '23:00',
                description: '14:00-23:00',
                isDefault: true,
                isActive: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 'night',
                name: '夜班',
                startTime: '22:00',
                endTime: '07:00',
                description: '22:00-07:00 (次日)',
                isDefault: true,
                isActive: true,
                createdAt: new Date().toISOString()
            }
        ];
    }

    /**
     * 获取默认班次（包含覆盖的修改）
     * @returns {Array} 默认班次数组
     */
    static getDefaultShifts() {
        const defaultDefinitions = this.getDefaultShiftDefinitions();
        const overrides = StorageManager.get(STORAGE_KEYS.DEFAULT_SHIFTS_OVERRIDE, {});

        return defaultDefinitions.map(shift => {
            const override = overrides[shift.id];
            if (override) {
                return { ...shift, ...override };
            }
            return { ...shift, isActive: true };
        });
    }

    /**
     * 获取所有班次（包括默认班次和自定义班次）
     * @returns {Array} 班次数组
     */
    static getAllShifts() {
        const customShifts = StorageManager.get(STORAGE_KEYS.SHIFTS, []);
        const defaultShifts = this.getDefaultShifts();

        return [...defaultShifts, ...customShifts];
    }

    /**
     * 获取所有可选择的班次（不包括已删除和已停用的）
     * @returns {Array} 班次数组
     */
    static getAvailableShifts() {
        const allShifts = this.getAllShifts();
        return allShifts.filter(s => !s.isDeleted && s.isActive !== false);
    }

    /**
     * 根据ID获取班次
     * @param {string} id - 班次ID
     * @returns {Object|null} 班次对象或null
     */
    static getShiftById(id) {
        const shifts = this.getAllShifts();
        return shifts.find(s => s.id === id) || null;
    }

    /**
     * 保存班次（支持默认班次和自定义班次）
     * @param {Object} shift - 班次对象
     * @returns {Object|null} 保存后的班次对象或null
     */
    static saveShift(shift) {
        const defaultShifts = this.getDefaultShiftDefinitions();
        const isDefaultShift = defaultShifts.some(s => s.id === shift.id);

        if (isDefaultShift) {
            return this.saveDefaultShiftOverride(shift);
        }

        const customShifts = StorageManager.get(STORAGE_KEYS.SHIFTS, []);

        if (shift.id) {
            const existingIndex = customShifts.findIndex(s => s.id === shift.id);
            if (existingIndex >= 0) {
                customShifts[existingIndex] = { ...customShifts[existingIndex], ...shift };
            } else {
                customShifts.push(shift);
            }
        } else {
            shift.id = this.generateId();
            shift.isDefault = false;
            shift.isDeleted = false;
            shift.isActive = true;
            shift.createdAt = new Date().toISOString();
            customShifts.push(shift);
        }

        shift.description = `${shift.startTime}-${shift.endTime}`;
        StorageManager.set(STORAGE_KEYS.SHIFTS, customShifts);

        return shift;
    }

    /**
     * 保存默认班次的覆盖修改
     * @param {Object} shift - 班次对象
     * @returns {Object} 保存后的班次对象
     */
    static saveDefaultShiftOverride(shift) {
        const overrides = StorageManager.get(STORAGE_KEYS.DEFAULT_SHIFTS_OVERRIDE, {});
        
        overrides[shift.id] = {
            name: shift.name,
            startTime: shift.startTime,
            endTime: shift.endTime,
            description: `${shift.startTime}-${shift.endTime}`,
            isActive: shift.isActive !== false,
            updatedAt: new Date().toISOString()
        };

        StorageManager.set(STORAGE_KEYS.DEFAULT_SHIFTS_OVERRIDE, overrides);
        return { ...shift, isDefault: true };
    }

    /**
     * 切换班次启用/停用状态
     * @param {string} id - 班次ID
     * @returns {Object|null} 更新后的班次对象或null
     */
    static toggleShiftActive(id) {
        const shift = this.getShiftById(id);
        if (!shift) return null;

        const newStatus = shift.isActive === false;
        shift.isActive = newStatus;

        return this.saveShift(shift);
    }

    /**
     * 删除班次（软删除，自定义班次才可以删除）
     * @param {string} id - 班次ID
     * @returns {boolean} 是否删除成功
     */
    static deleteShift(id) {
        const defaultShifts = this.getDefaultShiftDefinitions();
        const isDefaultShift = defaultShifts.some(s => s.id === id);

        if (isDefaultShift) {
            UIUtils.showToast('默认班次不可删除，可通过停用隐藏', 'warning');
            return false;
        }

        const customShifts = StorageManager.get(STORAGE_KEYS.SHIFTS, []);
        const shiftIndex = customShifts.findIndex(s => s.id === id);

        if (shiftIndex < 0) {
            return false;
        }

        customShifts[shiftIndex].isDeleted = true;
        customShifts[shiftIndex].deletedAt = new Date().toISOString();

        StorageManager.set(STORAGE_KEYS.SHIFTS, customShifts);
        return true;
    }

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID字符串
     */
    static generateId() {
        return 'custom_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 获取班次信息（兼容旧的SHIFT_TYPES）
     * @param {string} shiftType - 班次类型
     * @param {string} customStartTime - 自定义开始时间（旧版兼容）
     * @param {string} customEndTime - 自定义结束时间（旧版兼容）
     * @returns {Object} 班次信息对象
     */
    static getShiftInfo(shiftType, customStartTime = null, customEndTime = null) {
        const shift = this.getShiftById(shiftType);

        if (shift) {
            return {
                name: shift.name,
                startTime: shift.startTime,
                endTime: shift.endTime,
                description: shift.description
            };
        }

        if (shiftType === 'custom' && customStartTime && customEndTime) {
            return {
                name: '自定义',
                startTime: customStartTime,
                endTime: customEndTime,
                description: `${customStartTime}-${customEndTime}`
            };
        }

        return {
            name: '未知班次',
            startTime: '00:00',
            endTime: '00:00',
            description: '未知'
        };
    }
}

window.StorageManager = StorageManager;
window.ScheduleManager = ScheduleManager;
window.PunchManager = PunchManager;
window.ReportManager = ReportManager;
window.ShiftManager = ShiftManager;
window.SHIFT_TYPES = SHIFT_TYPES;
window.STORAGE_KEYS = STORAGE_KEYS;

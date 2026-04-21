/**
 * 工具函数模块
 * 提供通用的工具函数和辅助方法
 */

/**
 * 日期工具类
 */
class DateUtils {
    /**
     * 格式化日期为字符串
     * @param {Date|string} date - 日期对象或日期字符串
     * @param {string} format - 格式化模板 (默认: 'YYYY-MM-DD')
     * @returns {string} 格式化后的日期字符串
     */
    static format(date, format = 'YYYY-MM-DD') {
        const d = date instanceof Date ? date : new Date(date);
        
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        
        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    }

    /**
     * 解析日期字符串为 Date 对象
     * @param {string} dateStr - 日期字符串 (YYYY-MM-DD)
     * @returns {Date} 日期对象
     */
    static parse(dateStr) {
        return new Date(dateStr);
    }

    /**
     * 获取今日日期字符串
     * @returns {string} 今日日期 (YYYY-MM-DD)
     */
    static getToday() {
        return this.format(new Date());
    }

    /**
     * 获取今日完整日期时间字符串
     * @returns {string} 今日日期时间 (YYYY-MM-DD HH:mm:ss)
     */
    static getTodayDateTime() {
        return this.format(new Date(), 'YYYY-MM-DD HH:mm:ss');
    }

    /**
     * 获取当前时间字符串
     * @returns {string} 当前时间 (HH:mm:ss)
     */
    static getCurrentTime() {
        return this.format(new Date(), 'HH:mm:ss');
    }

    /**
     * 获取当前时间字符串（精确到分钟）
     * @returns {string} 当前时间 (HH:mm)
     */
    static getCurrentTimeShort() {
        return this.format(new Date(), 'HH:mm');
    }

    /**
     * 获取本周开始日期
     * @param {Date|string} date - 基准日期
     * @returns {string} 本周开始日期 (YYYY-MM-DD)
     */
    static getWeekStart(date = new Date()) {
        const d = date instanceof Date ? date : new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        return this.format(new Date(d.setDate(diff)));
    }

    /**
     * 获取本周结束日期
     * @param {Date|string} date - 基准日期
     * @returns {string} 本周结束日期 (YYYY-MM-DD)
     */
    static getWeekEnd(date = new Date()) {
        const d = date instanceof Date ? date : new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + 7;
        return this.format(new Date(d.setDate(diff)));
    }

    /**
     * 获取本月开始日期
     * @param {Date|string} date - 基准日期
     * @returns {string} 本月开始日期 (YYYY-MM-DD)
     */
    static getMonthStart(date = new Date()) {
        const d = date instanceof Date ? date : new Date(date);
        return this.format(new Date(d.getFullYear(), d.getMonth(), 1));
    }

    /**
     * 获取本月结束日期
     * @param {Date|string} date - 基准日期
     * @returns {string} 本月结束日期 (YYYY-MM-DD)
     */
    static getMonthEnd(date = new Date()) {
        const d = date instanceof Date ? date : new Date(date);
        return this.format(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    }

    /**
     * 获取日期是星期几
     * @param {Date|string} date - 日期
     * @returns {string} 星期几的中文名称
     */
    static getDayOfWeek(date = new Date()) {
        const d = date instanceof Date ? date : new Date(date);
        const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        return days[d.getDay()];
    }

    /**
     * 获取日期是星期几（简写）
     * @param {Date|string} date - 日期
     * @returns {string} 星期几的简写
     */
    static getDayOfWeekShort(date = new Date()) {
        const d = date instanceof Date ? date : new Date(date);
        const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        return days[d.getDay()];
    }

    /**
     * 计算两个日期之间的天数差
     * @param {Date|string} startDate - 开始日期
     * @param {Date|string} endDate - 结束日期
     * @returns {number} 天数差
     */
    static getDaysDiff(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end - start);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    /**
     * 添加天数到日期
     * @param {Date|string} date - 基准日期
     * @param {number} days - 要添加的天数（可以为负数）
     * @returns {string} 新的日期字符串
     */
    static addDays(date, days) {
        const d = date instanceof Date ? new Date(date) : new Date(date);
        d.setDate(d.getDate() + days);
        return this.format(d);
    }

    /**
     * 检查日期是否是今天
     * @param {string} dateStr - 日期字符串
     * @returns {boolean} 是否是今天
     */
    static isToday(dateStr) {
        return dateStr === this.getToday();
    }

    /**
     * 检查日期是否在本周内
     * @param {string} dateStr - 日期字符串
     * @returns {boolean} 是否在本周内
     */
    static isThisWeek(dateStr) {
        const weekStart = this.getWeekStart();
        const weekEnd = this.getWeekEnd();
        return dateStr >= weekStart && dateStr <= weekEnd;
    }

    /**
     * 检查日期是否在本月内
     * @param {string} dateStr - 日期字符串
     * @returns {boolean} 是否在本月内
     */
    static isThisMonth(dateStr) {
        const monthStart = this.getMonthStart();
        const monthEnd = this.getMonthEnd();
        return dateStr >= monthStart && dateStr <= monthEnd;
    }

    /**
     * 获取日期范围内的所有日期
     * @param {string} startDate - 开始日期
     * @param {string} endDate - 结束日期
     * @returns {Array} 日期字符串数组
     */
    static getDatesInRange(startDate, endDate) {
        const dates = [];
        let current = new Date(startDate);
        const end = new Date(endDate);
        
        while (current <= end) {
            dates.push(this.format(current));
            current.setDate(current.getDate() + 1);
        }
        
        return dates;
    }
}

/**
 * 时间工具类
 */
class TimeUtils {
    /**
     * 将时间字符串转换为分钟数
     * @param {string} time - 时间字符串 (HH:MM)
     * @returns {number} 分钟数
     */
    static toMinutes(time) {
        if (!time) return 0;
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    }

    /**
     * 将分钟数转换为时间字符串
     * @param {number} minutes - 分钟数
     * @returns {string} 时间字符串 (HH:MM)
     */
    static fromMinutes(minutes) {
        const hours = Math.floor(minutes / 60) % 24;
        const mins = minutes % 60;
        return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    }

    /**
     * 计算两个时间之间的分钟差
     * @param {string} startTime - 开始时间
     * @param {string} endTime - 结束时间
     * @returns {number} 分钟差
     */
    static getMinutesDiff(startTime, endTime) {
        const start = this.toMinutes(startTime);
        let end = this.toMinutes(endTime);
        
        if (end < start) {
            end += 24 * 60;
        }
        
        return end - start;
    }

    /**
     * 计算两个时间之间的小时差
     * @param {string} startTime - 开始时间
     * @param {string} endTime - 结束时间
     * @returns {number} 小时差（保留2位小数）
     */
    static getHoursDiff(startTime, endTime) {
        const minutes = this.getMinutesDiff(startTime, endTime);
        return Math.round((minutes / 60) * 100) / 100;
    }

    /**
     * 检查时间是否在指定范围内
     * @param {string} time - 要检查的时间
     * @param {string} startTime - 范围开始时间
     * @param {string} endTime - 范围结束时间
     * @returns {boolean} 是否在范围内
     */
    static isInRange(time, startTime, endTime) {
        const t = this.toMinutes(time);
        let start = this.toMinutes(startTime);
        let end = this.toMinutes(endTime);
        
        if (end < start) {
            end += 24 * 60;
        }
        
        return t >= start && t <= end;
    }

    /**
     * 格式化工作时长
     * @param {number} hours - 小时数
     * @returns {string} 格式化后的时长字符串
     */
    static formatWorkHours(hours) {
        if (!hours || hours <= 0) return '0小时';
        
        const wholeHours = Math.floor(hours);
        const minutes = Math.round((hours - wholeHours) * 60);
        
        if (wholeHours === 0) {
            return `${minutes}分钟`;
        } else if (minutes === 0) {
            return `${wholeHours}小时`;
        } else {
            return `${wholeHours}小时${minutes}分钟`;
        }
    }
}

/**
 * UI工具类
 */
class UIUtils {
    /**
     * 显示模态框
     * @param {string} modalId - 模态框ID
     */
    static showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    /**
     * 隐藏模态框
     * @param {string} modalId - 模态框ID
     */
    static hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    /**
     * 切换标签页
     * @param {string} tabId - 标签页ID
     */
    static switchTab(tabId) {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });

        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === tabId);
        });
    }

    /**
     * 显示消息提示
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型 ('success' | 'error' | 'warning' | 'info')
     */
    static showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        const styles = {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontSize: '0.95rem',
            fontWeight: '500',
            zIndex: '9999',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            animation: 'toastSlideIn 0.3s ease',
            maxWidth: '300px',
            wordBreak: 'break-word'
        };

        const typeColors = {
            success: 'linear-gradient(135deg, #67c23a 0%, #52b788 100%)',
            error: 'linear-gradient(135deg, #f56c6c 0%, #ef4444 100%)',
            warning: 'linear-gradient(135deg, #e6a23c 0%, #f59e0b 100%)',
            info: 'linear-gradient(135deg, #409eff 0%, #007bff 100%)'
        };

        styles.background = typeColors[type] || typeColors.info;

        Object.assign(toast.style, styles);

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toastSlideOut 0.3s ease forwards';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    /**
     * 显示确认对话框
     * @param {string} message - 确认消息
     * @returns {Promise<boolean>} 用户选择结果
     */
    static showConfirm(message) {
        return new Promise((resolve) => {
            const modal = document.getElementById('confirmModal');
            const messageEl = document.getElementById('confirmMessage');
            const confirmBtn = document.getElementById('confirmBtn');

            if (!modal || !messageEl || !confirmBtn) {
                resolve(false);
                return;
            }

            messageEl.textContent = message;
            this.showModal('confirmModal');

            const handleConfirm = () => {
                this.hideModal('confirmModal');
                cleanup();
                resolve(true);
            };

            const handleCancel = () => {
                this.hideModal('confirmModal');
                cleanup();
                resolve(false);
            };

            const cleanup = () => {
                confirmBtn.removeEventListener('click', handleConfirm);
                modal.querySelectorAll('.modal-close').forEach(btn => {
                    btn.removeEventListener('click', handleCancel);
                });
            };

            confirmBtn.addEventListener('click', handleConfirm);
            modal.querySelectorAll('.modal-close').forEach(btn => {
                btn.addEventListener('click', handleCancel);
            });

            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    handleCancel();
                }
            }, { once: true });
        });
    }

    /**
     * 设置输入框的值
     * @param {string} inputId - 输入框ID
     * @param {string} value - 值
     */
    static setInputValue(inputId, value) {
        const input = document.getElementById(inputId);
        if (input) {
            input.value = value;
        }
    }

    /**
     * 获取输入框的值
     * @param {string} inputId - 输入框ID
     * @returns {string} 输入框的值
     */
    static getInputValue(inputId) {
        const input = document.getElementById(inputId);
        return input ? input.value : '';
    }

    /**
     * 设置元素文本内容
     * @param {string} elementId - 元素ID
     * @param {string} text - 文本内容
     */
    static setText(elementId, text) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = text;
        }
    }

    /**
     * 设置元素HTML内容
     * @param {string} elementId - 元素ID
     * @param {string} html - HTML内容
     */
    static setHtml(elementId, html) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = html;
        }
    }

    /**
     * 禁用/启用元素
     * @param {string} elementId - 元素ID
     * @param {boolean} disabled - 是否禁用
     */
    static setDisabled(elementId, disabled) {
        const element = document.getElementById(elementId);
        if (element) {
            element.disabled = disabled;
        }
    }

    /**
     * 显示/隐藏元素
     * @param {string} elementId - 元素ID
     * @param {boolean} visible - 是否显示
     */
    static setVisible(elementId, visible) {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.display = visible ? '' : 'none';
        }
    }
}

/**
 * 状态文本映射
 */
const STATUS_TEXTS = {
    normal: '正常',
    late: '迟到',
    early: '早退',
    absent: '缺勤',
    no_schedule: '无排班',
    pending: '未打卡',
    late_early: '迟到早退'
};

/**
 * 状态样式类映射
 */
const STATUS_CLASSES = {
    normal: 'status-success',
    late: 'status-warning',
    early: 'status-danger',
    absent: 'status-danger',
    no_schedule: 'status-pending',
    pending: 'status-pending',
    late_early: 'status-warning'
};

/**
 * 获取状态文本
 * @param {string} status - 状态类型
 * @returns {string} 状态文本
 */
function getStatusText(status) {
    return STATUS_TEXTS[status] || status;
}

/**
 * 获取状态样式类
 * @param {string} status - 状态类型
 * @returns {string} 样式类名
 */
function getStatusClass(status) {
    return STATUS_CLASSES[status] || 'status-pending';
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes toastSlideIn {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes toastSlideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// 导出模块
window.DateUtils = DateUtils;
window.TimeUtils = TimeUtils;
window.UIUtils = UIUtils;
window.getStatusText = getStatusText;
window.getStatusClass = getStatusClass;

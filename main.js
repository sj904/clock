/**
 * 主入口文件
 * 负责协调各个模块之间的交互，处理全局事件
 */

class App {
    constructor() {
        this.init();
    }

    /**
     * 初始化应用
     */
    init() {
        this.bindGlobalEvents();
        this.initDefaultTab();
        this.setupKeyboardShortcuts();
    }

    /**
     * 绑定全局事件
     */
    bindGlobalEvents() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = e.target.dataset.tab;
                this.switchTab(tabId);
            });
        });

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.onTabVisible();
            }
        });
    }

    /**
     * 初始化默认标签页
     */
    initDefaultTab() {
        const activeTab = document.querySelector('.nav-btn.active');
        if (activeTab) {
            const tabId = activeTab.dataset.tab;
            this.switchTab(tabId, false);
        }
    }

    /**
     * 切换标签页
     * @param {string} tabId - 标签页ID
     * @param {boolean} refresh - 是否刷新模块数据
     */
    switchTab(tabId, refresh = true) {
        UIUtils.switchTab(tabId);

        if (refresh) {
            this.refreshModule(tabId);
        }
    }

    /**
     * 刷新指定模块
     * @param {string} tabId - 标签页ID
     */
    refreshModule(tabId) {
        switch (tabId) {
            case 'shift':
                if (window.shiftModule) {
                    window.shiftModule.refresh();
                }
                break;
            case 'schedule':
                if (window.scheduleModule) {
                    window.scheduleModule.refreshCurrentView();
                }
                break;
            case 'punch':
                if (window.punchModule) {
                    window.punchModule.refresh();
                }
                break;
            case 'report':
                if (window.reportModule) {
                    window.reportModule.refresh();
                }
                break;
        }
    }

    /**
     * 当标签页可见时触发
     */
    onTabVisible() {
        const activeNavBtn = document.querySelector('.nav-btn.active');
        if (activeNavBtn) {
            const tabId = activeNavBtn.dataset.tab;
            if (tabId === 'punch' && window.punchModule) {
                window.punchModule.refresh();
            }
        }
    }

    /**
     * 设置键盘快捷键
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        this.switchTab('shift');
                        break;
                    case '2':
                        e.preventDefault();
                        this.switchTab('schedule');
                        break;
                    case '3':
                        e.preventDefault();
                        this.switchTab('punch');
                        break;
                    case '4':
                        e.preventDefault();
                        this.switchTab('report');
                        break;
                }
            }

            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    /**
     * 关闭所有模态框
     */
    closeAllModals() {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }

    /**
     * 导出数据
     */
    exportData() {
        const data = {
            schedules: ScheduleManager.getAllSchedules(),
            punches: PunchManager.getAllPunches(),
            reports: ReportManager.getAllReports(),
            exportTime: new Date().toISOString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `attendance_data_${DateUtils.getToday()}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        UIUtils.showToast('数据导出成功', 'success');
    }

    /**
     * 导入数据
     * @param {File} file - 导入的文件
     */
    importData(file) {
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                const confirmed = await UIUtils.showConfirm(
                    '导入数据将覆盖现有数据，是否继续？\n\n建议先导出当前数据进行备份。'
                );
                
                if (confirmed) {
                    if (data.schedules) {
                        StorageManager.set(STORAGE_KEYS.SCHEDULES, data.schedules);
                    }
                    if (data.punches) {
                        StorageManager.set(STORAGE_KEYS.PUNCHES, data.punches);
                    }
                    if (data.reports) {
                        StorageManager.set(STORAGE_KEYS.DAILY_REPORTS, data.reports);
                    }

                    UIUtils.showToast('数据导入成功', 'success');
                    
                    this.refreshModule('schedule');
                    this.refreshModule('punch');
                    this.refreshModule('report');
                }
            } catch (error) {
                console.error('导入数据失败:', error);
                UIUtils.showToast('导入失败，请检查文件格式', 'error');
            }
        };
        reader.readAsText(file);
    }

    /**
     * 清空所有数据
     */
    async clearAllData() {
        const confirmed = await UIUtils.showConfirm(
            '确定要清空所有考勤数据吗？\n\n此操作不可恢复，建议先导出数据进行备份。'
        );

        if (confirmed) {
            const confirmedAgain = await UIUtils.showConfirm(
                '再次确认：清空所有数据后将无法恢复，确定继续吗？'
            );

            if (confirmedAgain) {
                StorageManager.clearAll();
                UIUtils.showToast('数据已清空', 'success');
                
                this.refreshModule('schedule');
                this.refreshModule('punch');
                this.refreshModule('report');
            }
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});

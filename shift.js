/**
 * 班次管理功能模块
 * 负责班次的增删改查和界面展示
 */

class ShiftModule {
    constructor() {
        this.currentEditShift = null;
        this.showInactive = false;
        this.init();
    }

    /**
     * 初始化模块
     */
    init() {
        this.bindEvents();
        this.renderShifts();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        const addShiftBtn = document.getElementById('addShiftBtn');
        const shiftForm = document.getElementById('shiftForm');
        const modalCloseButtons = document.querySelectorAll('#shiftModal .modal-close');
        const shiftModal = document.getElementById('shiftModal');
        const showInactiveCheckbox = document.getElementById('showInactiveShifts');

        if (addShiftBtn) {
            addShiftBtn.addEventListener('click', () => this.openAddShiftModal());
        }

        if (shiftForm) {
            shiftForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        if (modalCloseButtons) {
            modalCloseButtons.forEach(btn => {
                btn.addEventListener('click', () => this.closeModal());
            });
        }

        if (shiftModal) {
            shiftModal.addEventListener('click', (e) => {
                if (e.target === shiftModal) {
                    this.closeModal();
                }
            });
        }

        if (showInactiveCheckbox) {
            showInactiveCheckbox.addEventListener('change', (e) => {
                this.showInactive = e.target.checked;
                this.renderShifts();
            });
        }
    }

    /**
     * 打开添加班次模态框
     */
    openAddShiftModal() {
        this.currentEditShift = null;
        UIUtils.setText('shiftModalTitle', '添加班次');
        UIUtils.setInputValue('shiftName', '');
        UIUtils.setInputValue('shiftStartTime', '');
        UIUtils.setInputValue('shiftEndTime', '');
        UIUtils.setInputValue('shiftDescription', '');
        UIUtils.showModal('shiftModal');
    }

    /**
     * 打开编辑班次模态框
     * @param {Object} shift - 班次对象
     */
    openEditShiftModal(shift) {
        this.currentEditShift = shift;
        UIUtils.setText('shiftModalTitle', '编辑班次');
        UIUtils.setInputValue('shiftName', shift.name);
        UIUtils.setInputValue('shiftStartTime', shift.startTime);
        UIUtils.setInputValue('shiftEndTime', shift.endTime);
        UIUtils.setInputValue('shiftDescription', shift.description || '');
        UIUtils.showModal('shiftModal');
    }

    /**
     * 关闭模态框
     */
    closeModal() {
        UIUtils.hideModal('shiftModal');
        this.currentEditShift = null;
    }

    /**
     * 处理表单提交
     * @param {Event} e - 事件对象
     */
    handleFormSubmit(e) {
        e.preventDefault();

        const name = UIUtils.getInputValue('shiftName').trim();
        const startTime = UIUtils.getInputValue('shiftStartTime');
        const endTime = UIUtils.getInputValue('shiftEndTime');
        const description = UIUtils.getInputValue('shiftDescription').trim();

        if (!name) {
            UIUtils.showToast('请输入班次名称', 'error');
            return;
        }

        if (!startTime || !endTime) {
            UIUtils.showToast('请选择班次时间', 'error');
            return;
        }

        const shift = {
            name: name,
            startTime: startTime,
            endTime: endTime,
            description: description || `${startTime}-${endTime}`,
            updatedAt: new Date().toISOString()
        };

        if (this.currentEditShift && this.currentEditShift.id) {
            shift.id = this.currentEditShift.id;
            shift.isDefault = this.currentEditShift.isDefault;
            shift.isActive = this.currentEditShift.isActive !== false;
            shift.createdAt = this.currentEditShift.createdAt;
        }

        const savedShift = ShiftManager.saveShift(shift);

        if (savedShift) {
            UIUtils.showToast(this.currentEditShift ? '班次更新成功' : '班次添加成功', 'success');
            this.closeModal();
            this.renderShifts();

            if (window.scheduleModule) {
                window.scheduleModule.refreshShiftOptions();
            }
        } else {
            UIUtils.showToast('保存失败，请重试', 'error');
        }
    }

    /**
     * 切换班次启用/停用状态
     * @param {string} id - 班次ID
     */
    async toggleShiftActive(id) {
        const shift = ShiftManager.getShiftById(id);
        if (!shift) return;

        const action = shift.isActive === false ? '启用' : '停用';
        const confirmed = await UIUtils.showConfirm(`确定要${action}该班次吗？`);

        if (confirmed) {
            const updatedShift = ShiftManager.toggleShiftActive(id);
            if (updatedShift) {
                UIUtils.showToast(`班次已${action}`, 'success');
                this.renderShifts();

                if (window.scheduleModule) {
                    window.scheduleModule.refreshShiftOptions();
                }
            }
        }
    }

    /**
     * 渲染班次列表
     */
    renderShifts() {
        const allShifts = ShiftManager.getAllShifts();
        const shiftList = document.getElementById('shiftList');

        if (!shiftList) return;

        let filteredShifts = allShifts.filter(s => !s.isDeleted);

        if (!this.showInactive) {
            filteredShifts = filteredShifts.filter(s => s.isActive !== false);
        }

        if (filteredShifts.length === 0) {
            shiftList.innerHTML = '<p class="no-data">暂无班次</p>';
            return;
        }

        filteredShifts.sort((a, b) => {
            if (a.isDefault !== b.isDefault) {
                return a.isDefault ? -1 : 1;
            }
            return 0;
        });

        let html = '';
        filteredShifts.forEach(shift => {
            html += this.renderShiftItem(shift);
        });

        shiftList.innerHTML = html;
    }

    /**
     * 渲染单个班次项
     * @param {Object} shift - 班次对象
     * @returns {string} HTML字符串
     */
    renderShiftItem(shift) {
        const isDefault = shift.isDefault;
        const isActive = shift.isActive !== false;
        const defaultBadge = isDefault ? '<span class="default-badge">默认</span>' : '';
        const inactiveBadge = !isActive ? '<span class="inactive-badge">已停用</span>' : '';
        const inactiveClass = !isActive ? 'shift-item-inactive' : '';

        const toggleBtnClass = isActive ? 'btn-warning' : 'btn-success';
        const toggleBtnText = isActive ? '停用' : '启用';

        const deleteBtn = isDefault ? '' :
            `<button class="btn btn-small btn-danger"
                    onclick="shiftModule.deleteShift('${shift.id}')">
                删除
            </button>`;

        return `
            <div class="shift-item ${inactiveClass}">
                <div class="shift-info">
                    <div class="shift-name">
                        ${shift.name}
                        ${defaultBadge}
                        ${inactiveBadge}
                    </div>
                    <div class="shift-time">${shift.startTime} - ${shift.endTime}</div>
                    ${shift.description && shift.description !== `${shift.startTime}-${shift.endTime}` ?
                        `<div class="shift-description">${shift.description}</div>` : ''}
                </div>
                <div class="shift-actions">
                    <button class="btn btn-small btn-secondary"
                            onclick="shiftModule.openEditShiftModal(${this.escapeJsonForHtml(shift)})">
                        编辑
                    </button>
                    <button class="btn btn-small ${toggleBtnClass}"
                            onclick="shiftModule.toggleShiftActive('${shift.id}')">
                        ${toggleBtnText}
                    </button>
                    ${deleteBtn}
                </div>
            </div>
        `;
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
     * 删除班次
     * @param {string} id - 班次ID
     */
    async deleteShift(id) {
        const confirmed = await UIUtils.showConfirm('确定要删除这个班次吗？\n\n注意：已使用该班次的排班记录不会受影响。');

        if (confirmed) {
            const success = ShiftManager.deleteShift(id);

            if (success) {
                UIUtils.showToast('班次删除成功', 'success');
                this.renderShifts();

                if (window.scheduleModule) {
                    window.scheduleModule.refreshShiftOptions();
                }
            }
        }
    }

    /**
     * 刷新班次模块
     */
    refresh() {
        this.renderShifts();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.shiftModule = new ShiftModule();
});

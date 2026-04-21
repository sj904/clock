/**
 * 班次管理功能模块
 * 负责班次的增删改查和界面展示
 */

class ShiftModule {
    constructor() {
        this.currentEditShift = null;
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
        if (shift.isDefault) {
            UIUtils.showToast('默认班次不可编辑', 'warning');
            return;
        }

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
     * 渲染班次列表
     */
    renderShifts() {
        this.renderDefaultShifts();
        this.renderCustomShifts();
    }

    /**
     * 渲染默认班次列表
     */
    renderDefaultShifts() {
        const defaultShifts = ShiftManager.getDefaultShifts();
        const defaultShiftList = document.getElementById('defaultShiftList');

        if (!defaultShiftList) return;

        if (defaultShifts.length === 0) {
            defaultShiftList.innerHTML = '<p class="no-data">暂无默认班次</p>';
            return;
        }

        let html = '';
        defaultShifts.forEach(shift => {
            html += this.renderShiftItem(shift, true);
        });

        defaultShiftList.innerHTML = html;
    }

    /**
     * 渲染自定义班次列表
     */
    renderCustomShifts() {
        const allShifts = ShiftManager.getAllShifts();
        const customShifts = allShifts.filter(s => !s.isDefault && !s.isDeleted);
        const customShiftList = document.getElementById('customShiftList');

        if (!customShiftList) return;

        if (customShifts.length === 0) {
            customShiftList.innerHTML = '<p class="no-data">暂无自定义班次</p>';
            return;
        }

        let html = '';
        customShifts.forEach(shift => {
            html += this.renderShiftItem(shift, false);
        });

        customShiftList.innerHTML = html;
    }

    /**
     * 渲染单个班次项
     * @param {Object} shift - 班次对象
     * @param {boolean} isDefault - 是否为默认班次
     * @returns {string} HTML字符串
     */
    renderShiftItem(shift, isDefault) {
        const defaultBadge = isDefault ? '<span class="default-badge">默认</span>' : '';
        const editBtn = isDefault ? '' : 
            `<button class="btn btn-small btn-secondary" 
                    onclick="shiftModule.openEditShiftModal(${JSON.stringify(shift).replace(/"/g, '&quot;')})">
                编辑
            </button>`;
        const deleteBtn = isDefault ? '' : 
            `<button class="btn btn-small btn-danger" 
                    onclick="shiftModule.deleteShift('${shift.id}')">
                删除
            </button>`;

        return `
            <div class="shift-item">
                <div class="shift-info">
                    <div class="shift-name">
                        ${shift.name}
                        ${defaultBadge}
                    </div>
                    <div class="shift-time">${shift.startTime} - ${shift.endTime}</div>
                    ${shift.description && shift.description !== `${shift.startTime}-${shift.endTime}` ? 
                        `<div class="shift-description">${shift.description}</div>` : ''}
                </div>
                <div class="shift-actions">
                    ${editBtn}
                    ${deleteBtn}
                </div>
            </div>
        `;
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

// 初始化班次模块
document.addEventListener('DOMContentLoaded', () => {
    window.shiftModule = new ShiftModule();
});

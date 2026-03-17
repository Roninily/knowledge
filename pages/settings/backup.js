// pages/settings/backup.js
const { StorageManager } = require('../../utils/storage');

Page({
  data: {
    stats: {}
  },

  onLoad() {
    this.loadStats();
  },

  loadStats() {
    const stats = StorageManager.getStats();
    this.setData({ stats });
  },

  // **导出备份**
  exportData() {
    const backup = StorageManager.backup();
    const backupStr = JSON.stringify(backup, null, 2);
    
    wx.setClipboardData({
      data: backupStr,
      success: () => {
        wx.showModal({
          title: '备份成功',
          content: '数据已复制到剪贴板，请粘贴保存到安全位置',
          showCancel: false
        });
      }
    });
  },

  // **导入恢复**
  importData() {
    wx.showModal({
      title: '数据导入',
      content: '请粘贴之前备份的数据（将覆盖所有现有数据）',
      editable: true,
      placeholderText: '粘贴JSON格式的备份数据',
      success: (res) => {
        if (res.confirm && res.content) {
          try {
            const backupData = JSON.parse(res.content);
            const result = StorageManager.restore(backupData);
            
            if (result.success) {
              wx.showToast({ title: '恢复成功', icon: 'success' });
              this.loadStats();
            }
          } catch (error) {
            wx.showToast({ title: '数据格式错误', icon: 'error' });
          }
        }
      }
    });
  },

  // **清空所有数据**
  clearAll() {
    wx.showModal({
      title: '危险操作',
      content: '确定要清空所有数据吗？此操作不可恢复！',
      confirmColor: '#ff0000',
      success: (res) => {
        if (res.confirm) {
          Object.values(STORAGE_KEYS).forEach(key => {
            StorageManager.clear(key);
          });
          wx.showToast({ title: '已清空', icon: 'success' });
          this.loadStats();
        }
      }
    });
  }
});
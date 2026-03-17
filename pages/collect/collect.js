// pages/collect/collect.js
const { StorageManager, STORAGE_KEYS } = require('../../utils/storage');

Page({
  data: {
    collects: []
  },

  onLoad() {
    this.loadCollects();
  },

  // **查：显示收藏列表（带图书详情）**
  loadCollects() {
    const collects = StorageManager.getAll(STORAGE_KEYS.COLLECTS, {
      sortBy: '_createTime',
      order: 'desc'
    });
    
    // 关联图书详情
    const books = StorageManager.getAll(STORAGE_KEYS.BOOKS);
    const enrichedCollects = collects.map(collect => {
      const book = books.find(b => 
        b.id === collect.id || b._id === collect._id
      );
      return { ...collect, bookInfo: book || null };
    });
    
    this.setData({ collects: enrichedCollects });
  },

  // **删：取消收藏**
  uncollect(e) {
    const { id } = e.currentTarget.dataset;
    const result = StorageManager.delete(STORAGE_KEYS.COLLECTS, id);
    if (result.success) {
      this.loadCollects();
      wx.showToast({ title: '取消成功', icon: 'success' });
    }
  }
});
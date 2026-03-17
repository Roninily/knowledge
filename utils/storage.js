// utils/storage.js - 统一数据存储操作中心
const STORAGE_VERSION = '1.0.0'; // 数据版本，用于迁移
const STORAGE_PREFIX = 'smart_book_'; // 命名空间

// 存储类型枚举
const STORAGE_KEYS = {
  USER_INFO: 'userInfo',
  COLLECTS: 'collects',
  CART: 'cart',
  FEEDBACK: 'feedbackList',
  LOGS: 'logs',
  BOOKS: 'books', // 新增：图书管理
  CATEGORIES: 'categories', // 新增：分类管理
  ORDERS: 'orders', // 新增：订单管理
  BROWSE_HISTORY: 'browseHistory' // 新增：浏览历史
};

class StorageManager {
  // 增：创建数据（支持单条或数组）
  static create(key, data) {
    try {
      const list = this.getAll(key);
      const newData = Array.isArray(data) 
        ? [...list, ...data.map(item => ({ ...item, _id: this.generateId(), _createTime: Date.now() }))]
        : [...list, { ...data, _id: this.generateId(), _createTime: Date.now() }];
      
      wx.setStorageSync(this.getKey(key), newData);
      return { success: true, data: newData };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // 查：获取所有数据（支持排序、过滤）
  static getAll(key, options = {}) {
    try {
      const { sortBy = '_createTime', order = 'desc', filter } = options;
      let list = wx.getStorageSync(this.getKey(key)) || [];
      
      // 数据过滤
      if (filter && typeof filter === 'function') {
        list = list.filter(filter);
      }
      
      // 数据排序
      list.sort((a, b) => {
        const valA = a[sortBy];
        const valB = b[sortBy];
        return order === 'desc' ? valB - valA : valA - valB;
      });
      
      return list;
    } catch (error) {
      console.error(`获取${key}数据失败:`, error);
      return [];
    }
  }

  // 查：根据ID获取单条数据
  static getById(key, id) {
    const list = this.getAll(key);
    return list.find(item => item.id === id || item._id === id) || null;
  }

  // 改：更新数据（支持部分更新）
  static update(key, id, updates) {
    try {
      const list = this.getAll(key);
      const index = list.findIndex(item => item.id === id || item._id === id);
      
      if (index === -1) {
        return { success: false, error: '数据不存在' };
      }
      
      // 保留原数据，执行部分更新
      list[index] = { 
        ...list[index], 
        ...updates, 
        _updateTime: Date.now() 
      };
      
      wx.setStorageSync(this.getKey(key), list);
      return { success: true, data: list[index] };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // 删：根据ID删除数据
  static delete(key, id) {
    try {
      const list = this.getAll(key);
      const filteredList = list.filter(item => item.id !== id && item._id !== id);
      
      if (list.length === filteredList.length) {
        return { success: false, error: '数据不存在' };
      }
      
      wx.setStorageSync(this.getKey(key), filteredList);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // 删：批量删除（支持条件过滤）
  static deleteMany(key, condition) {
    try {
      let list = this.getAll(key);
      const originalLength = list.length;
      
      if (typeof condition === 'function') {
        list = list.filter(item => !condition(item));
      } else if (Array.isArray(condition)) {
        // 删除ID数组中的数据
        const idSet = new Set(condition);
        list = list.filter(item => !idSet.has(item.id) && !idSet.has(item._id));
      }
      
      wx.setStorageSync(this.getKey(key), list);
      return { 
        success: true, 
        deletedCount: originalLength - list.length 
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // 清空整个数据集
  static clear(key) {
    try {
      wx.removeStorageSync(this.getKey(key));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // 数据备份（导出）
  static backup() {
    const backupData = {};
    Object.values(STORAGE_KEYS).forEach(key => {
      backupData[key] = this.getAll(key);
    });
    
    return {
      version: STORAGE_VERSION,
      timestamp: Date.now(),
      data: backupData
    };
  }

  // 数据恢复（导入）
  static restore(backupData) {
    try {
      const { version, data } = backupData;
      
      // 版本兼容性检查
      if (version !== STORAGE_VERSION) {
        console.warn('数据版本不匹配，可能导致兼容性问题');
      }
      
      Object.keys(data).forEach(key => {
        wx.setStorageSync(this.getKey(key), data[key]);
      });
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // 私有：生成唯一ID
  static generateId() {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // 私有：获取带前缀的存储Key
  static getKey(key) {
    return `${STORAGE_PREFIX}${key}`;
  }

  // 获取存储统计信息
  static getStats() {
    const stats = {};
    let totalSize = 0;
    
    Object.values(STORAGE_KEYS).forEach(key => {
      const data = wx.getStorageSync(this.getKey(key)) || [];
      const size = JSON.stringify(data).length;
      stats[key] = {
        count: data.length,
        size: `${(size / 1024).toFixed(2)} KB`
      };
      totalSize += size;
    });
    
    return {
      ...stats,
      totalSize: `${(totalSize / 1024).toFixed(2)} KB`,
      maxSize: '10 MB' // 微信小程序本地存储上限
    };
  }
}

module.exports = { StorageManager, STORAGE_KEYS };
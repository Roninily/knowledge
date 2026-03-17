// pages/admin/orders.js
const app = getApp();

Page({
  data: {
    orders: [],
    isLoading: false
  },

  onLoad() {
    this.loadOrders();
  },

  // **查：加载订单列表**
  loadOrders() {
    this.setData({ isLoading: true });
    wx.showLoading({ title: '加载中...' });

    wx.request({
      url: app.globalData.API_BASE_URL,
      data: {
        action: 'get_orders',
        user_id: app.globalData.userId
      },
      success: (res) => {
        if (res.data.code === 200) {
          this.setData({ orders: res.data.data || [] });
        } else {
          wx.showToast({ title: '加载失败', icon: 'error' });
        }
      },
      fail: (err) => {
        console.error('加载订单失败:', err);
        wx.showToast({ title: '网络错误', icon: 'error' });
      },
      complete: () => {
        this.setData({ isLoading: false });
        wx.hideLoading();
      }
    });
  }
});
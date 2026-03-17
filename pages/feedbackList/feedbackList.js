// pages/admin/feedbackList.js
const API_BASE_URL = 'http://localhost/myapi/api.php';

Page({
  data: {
    feedbackList: [],
    isLoading: false
  },

  onLoad() {
    this.loadFeedbackList();
  },

  onShow() {
    this.loadFeedbackList(); // 返回页面时刷新
  },

  // **从后端加载反馈列表**
  loadFeedbackList() {
    this.setData({ isLoading: true });
    wx.showLoading({ title: '加载中...' });

    wx.request({
      url: `${API_BASE_URL}?action=get_feedbacks`,
      method: 'GET',
      success: (res) => {
        if (res.data.code === 200) {
          this.setData({ feedbackList: res.data.data || [] });
        } else {
          this.showToast('加载失败: ' + res.data.msg);
        }
      },
      fail: (err) => {
        console.error('加载失败:', err);
        this.showToast('无法连接服务器');
      },
      complete: () => {
        this.setData({ isLoading: false });
        wx.hideLoading();
      }
    });
  },

  // **删除反馈（调用后端）**
  deleteFeedback(e) {
    const { id } = e.currentTarget.dataset;

    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复！',
      confirmColor: '#ff0000',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          
          wx.request({
            url: `${API_BASE_URL}?action=delete_feedback&id=${id}`,
            method: 'GET',
            success: (res) => {
              if (res.data.code === 200) {
                wx.showToast({ title: '删除成功', icon: 'success' });
                this.loadFeedbackList(); // 刷新列表
              } else {
                this.showToast(res.data.msg || '删除失败');
              }
            },
            fail: (err) => {
              console.error('删除失败:', err);
              this.showToast('网络错误');
            },
            complete: () => {
              wx.hideLoading();
            }
          });
        }
      }
    });
  },

  showToast(title) {
    wx.showToast({ title, icon: 'none' });
  }
});
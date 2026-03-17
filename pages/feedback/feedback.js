// pages/admin/feedback.js
const API_BASE_URL = 'http://localhost/myapi/api.php'; // 使用你的实际IP

Page({
  data: {
    formData: { name: '', phone: '', type: '需求', content: '' },
    feedbackTypes: ['需求', 'bug反馈', '建议', '投诉', '其他']
  },

  onInputChange(e) {
    const { field } = e.currentTarget.dataset;
    this.setData({ [`formData.${field}`]: e.detail.value.trim() });
  },

  onRadioChange(e) {
    this.setData({ 'formData.type': e.detail.value });
  },

  // **提交反馈到后端**
  submit() {
    const { name, phone, type, content } = this.data.formData;

    // 前端验证
    if (!name) return this.showToast('请输入姓名', 'error');
    if (!/^1[3-9]\d{9}$/.test(phone)) return this.showToast('手机号格式错误', 'error');
    if (!content) return this.showToast('请输入反馈内容', 'error');

    wx.showLoading({ title: '提交中...', mask: true });

    wx.request({
      url: `${API_BASE_URL}?action=add_feedback`,
      method: 'POST',
      data: { name, phone, type, content },
      success: (res) => {
        if (res.data.code === 200) {
          wx.showToast({ title: '提交成功', icon: 'success' });
          this.setData({ formData: { name: '', phone: '', type: '需求', content: '' } });
        } else {
          this.showToast(res.data.msg || '提交失败', 'error');
        }
      },
      fail: (err) => {
        console.error('提交失败:', err);
        this.showToast('网络错误，请检查API地址', 'error');
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  // 跳转到反馈列表
  viewFeedbacks() {
    wx.navigateTo({ url: '/pages/feedbackList/feedbackList' });
  },

  showToast(title, icon = 'none') {
    wx.showToast({ title, icon: icon === 'error' ? 'none' : icon });
  }
});
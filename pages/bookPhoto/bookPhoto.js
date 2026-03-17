// pages/bookPhoto/bookPhoto.js
// ⚠️ 统一内网IP
const API_BASE_URL = 'http://172.20.10.4:3869';  

Page({
  data: { bookCovers: [] },

  onLoad() {
    this.getBookCovers();
  },

  // 获取图书封面：增加错误处理和loading
  getBookCovers() {
    wx.showLoading({ title: '加载封面中...', mask: true });

    wx.request({
      url: `${API_BASE_URL}/api/bookCovers`, // 统一路径+IP
      method: 'GET',
      success: (res) => {
        console.log('封面请求成功:', res);
        if (res.data && res.data.code === 200) {
          const bookCovers = res.data.data || [];
          this.setData({ bookCovers });
          // 检查封面地址是否有效
          const hasNoImage = bookCovers.some(item => !item.image);
          if (hasNoImage) console.warn('警告：部分封面缺少图片地址');
        } else {
          console.error('封面数据格式错误:', res);
          this.showToast('封面加载失败');
        }
      },
      // 🔴 新增：失败处理
      fail: (err) => {
        console.error('封面请求失败:', err);
        this.showToast('无法连接服务器，请检查IP');
      },
      // 🔴 新增：关闭loading
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  previewImage(e) {
    const current = e.currentTarget.dataset.src;
    if (!current) {
      this.showToast('图片地址无效');
      return;
    }
    const urls = this.data.bookCovers.map(item => item.image).filter(Boolean); // 过滤无效地址
    wx.previewImage({ current, urls });
  },

  showToast(title) {
    wx.showToast({ title, icon: 'none', duration: 2000 });
  }
});
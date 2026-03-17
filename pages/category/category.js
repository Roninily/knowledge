// pages/category/category.js
// ⚠️ 统一内网IP，删除127.0.0.1（模拟器/手机无法访问）
const API_BASE_URL = 'http://172.20.10.4:3869';  

Page({
  data: { categoryList: [] },

  onLoad() {
    this.getCategoryList();
  },

  // 获取分类列表：增加失败处理和loading管理
  getCategoryList() {
    wx.showLoading({ title: '加载分类中...', mask: true });

    wx.request({
      url: `${API_BASE_URL}/api/categories`, // 统一路径+IP
      method: 'GET',
      success: (res) => {
        console.log('分类请求成功:', res);
        if (res.data && res.data.code === 200) {
          this.setData({ categoryList: res.data.data || [] });
          // 检查分类数据是否含必要字段
          if (this.data.categoryList.length === 0) this.showToast('暂无分类数据');
        } else {
          console.error('分类数据格式错误:', res);
          this.showToast('分类加载失败');
        }
      },
      // 🔴 新增：处理请求失败（如IP错误、后端未启动）
      fail: (err) => {
        console.error('分类请求失败:', err);
        this.showToast('无法连接服务器，请检查后端状态');
      },
      // 🔴 新增：确保loading必关
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  onCategoryTap(e) {
    const { id, name } = e.currentTarget.dataset;
    if (!id || !name) {
      console.error('分类ID或名称缺失');
      this.showToast('分类信息有误');
      return;
    }
    wx.navigateTo({
      url: `/pages/categoryBooks/categoryBooks?id=${id}&name=${encodeURIComponent(name)}`, // 转义特殊字符
      fail: () => this.showToast('跳转分类图书页失败')
    });
  },

  // 统一提示方法
  showToast(title) {
    wx.showToast({ title, icon: 'none', duration: 2000 });
  }
});
// pages/categoryBooks/categoryBooks.js
const API_BASE_URL = 'http://172.20.10.4:3869';

Page({
  data: {
    categoryId: '',
    categoryName: '',
    bookList: [],
    page: 1,
    pageSize: 10,
    isLoading: false,
    isFinish: false
  },

  onLoad(options) {
    const { id, name } = options;
    this.setData({
      categoryId: id,
      categoryName: decodeURIComponent(name)
    });
    
    // 设置页面标题
    wx.setNavigationBarTitle({
      title: `${this.data.categoryName}类图书`
    });
    
    this.getCategoryBooks();
  },

  // ✅ 获取分类图书（模拟数据+真实请求二选一）
  getCategoryBooks() {
    if (this.data.isLoading) return;

    this.setData({ isLoading: true });
    wx.showLoading({ title: '加载中...', mask: true });

    // 方案一：使用模拟数据（快速测试）
    this.useMockData();
    
    // 方案二：真实API请求（需要后端支持）
    // this.useRealAPI();
  },

  // 方案一：模拟数据 - 生成图书1~9占位格式
  useMockData() {
    const { page, pageSize } = this.data;
    
    // 模拟异步延迟
    setTimeout(() => {
      // 生成分类图书数据（图书1、图书2...）
      const mockBooks = Array.from({ length: pageSize }, (_, i) => {
        const bookNumber = (page - 1) * pageSize + i + 1;
        return {
          id: bookNumber,
          title: `图书${bookNumber}`,  // 图书1、图书2...
          author: '未知作者',
          cover: `https://picsum.photos/200/280?random=${bookNumber}`,
          price: (Math.random() * 50 + 20).toFixed(2),
          description: '这是该分类下的图书简介占位内容。'
        };
      });

      const newBooks = page === 1 ? mockBooks : [...this.data.bookList, ...mockBooks];
      const isFinish = mockBooks.length < this.data.pageSize;

      this.setData({
        bookList: newBooks,
        isFinish,
        isLoading: false
      });

      wx.hideLoading();
    }, 500);
  },

  // 方案二：真实API请求
  useRealAPI() {
    wx.request({
      url: `${API_BASE_URL}/api/books`,
      data: {
        categoryId: this.data.categoryId,
        page: this.data.page,
        pageSize: this.data.pageSize
      },
      success: (res) => {
        if (res.data.code === 200) {
          const newBooks = res.data.data || [];
          const isFinish = newBooks.length < this.data.pageSize;
          
          this.setData({
            bookList: this.data.page === 1 ? newBooks : [...this.data.bookList, ...newBooks],
            isFinish,
            isLoading: false
          });
        }
      },
      fail: () => {
        this.showToast('加载失败');
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  onReachBottom() {
    if (this.data.isLoading || this.data.isFinish) return;
    
    this.setData({
      page: this.data.page + 1
    }, () => {
      this.getCategoryBooks();
    });
  },

  onBookTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/bookDetail/bookDetail?id=${id}`
    });
  },

  showToast(title) {
    wx.showToast({ title, icon: 'none' });
  }
});
// pages/bookDetail/bookDetail.js
const { StorageManager, STORAGE_KEYS } = require('../../utils/storage');
const API_BASE_URL = 'http://172.20.10.4:3869 ';

Page({
  data: {
    bookInfo: null,
    isCollect: false,
    loading: true,
    errorMsg: ''
  },

  onLoad(options) {
    const { id } = options;
    if (!id) {
      wx.showModal({
        title: '错误',
        content: '图书ID不存在',
        showCancel: false,
        success: () => wx.navigateBack()
      });
      return;
    }
    this.getBookDetail(id);
    this.checkCollect(id);
  },

  // 获取图书详情（带容错）
  getBookDetail(id) {
    wx.showLoading({ title: '加载中', mask: true });
    
    wx.request({
      url: `${API_BASE_URL}/api/books/${id}`,
      success: (res) => {
        if (res.data && res.data.code === 200) {
          const bookInfo = res.data.data;
          this.setData({ bookInfo, loading: false });
          // ✅ 记录浏览历史
          this.addBrowseHistory(bookInfo);
        } else {
          this.fallbackLoadBook(id);
        }
      },
      fail: (err) => {
        console.error('详情请求失败:', err);
        this.fallbackLoadBook(id);
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  // 备用方案：从本地缓存或模拟数据加载
  fallbackLoadBook(id) {
    wx.showToast({ title: '使用本地服务器数据', icon: 'none', duration: 1500 });
    
    // 方案1：尝试从首页缓存的图书列表中找
    const pages = getCurrentPages();
    const indexPage = pages.find(p => p.route === 'pages/index/index');
    if (indexPage && indexPage.data.bookList) {
      const book = indexPage.data.bookList.find(b => b.id == id);
      if (book) {
        this.setData({ bookInfo: book, loading: false });
        this.addBrowseHistory(book);
        return;
      }
    }

    // 方案2：使用模拟数据
    const mockBook = {
      id: parseInt(id),
      title: `图书${id}`,
      author: '未知作者',
      cover: 'https://picsum.photos/400/600?random= ' + id,
      price: '39.90',
      description: '这是一本好书的简介内容，真实数据需要从后端获取。'
    };
    
    this.setData({ bookInfo: mockBook, loading: false });
    this.addBrowseHistory(mockBook);
  },

  // ✅ 新增：记录浏览历史
  addBrowseHistory(bookInfo) {
    StorageManager.create(STORAGE_KEYS.BROWSE_HISTORY, {
      id: bookInfo.id,
      title: bookInfo.title,
      cover: bookInfo.cover,
      viewTime: Date.now()
    });
  },

  // **查：检查收藏状态**
  checkCollect(id) {
    const collects = StorageManager.getAll(STORAGE_KEYS.COLLECTS);
    const isCollect = collects.some(item => item.id === id);
    this.setData({ isCollect });
  },

  // **增/删：收藏/取消收藏**
  toggleCollect() {
    const { bookInfo, isCollect } = this.data;
    if (!bookInfo) return;
    
    if (isCollect) {
      // 删除收藏
      const result = StorageManager.delete(STORAGE_KEYS.COLLECTS, bookInfo.id);
      if (result.success) {
        wx.showToast({ title: '已取消收藏', icon: 'none' });
      }
    } else {
      // 添加收藏
      const result = StorageManager.create(STORAGE_KEYS.COLLECTS, {
        id: bookInfo.id,
        title: bookInfo.title,
        cover: bookInfo.cover,
        createTime: Date.now()
      });
      if (result.success) {
        wx.showToast({ title: '收藏成功', icon: 'success' });
      }
    }
    
    this.setData({ isCollect: !isCollect });
  },

  // **增：加入购物车**
  addToCart() {
    const { bookInfo } = this.data;
    if (!bookInfo) return;
    
    // 检查是否已存在
    const cartItems = StorageManager.getAll(STORAGE_KEYS.CART);
    const exist = cartItems.find(item => item.id === bookInfo.id);
    
    if (exist) {
      // 更新数量
      StorageManager.update(STORAGE_KEYS.CART, bookInfo.id, {
        quantity: exist.quantity + 1
      });
      wx.showToast({ title: '数量+1', icon: 'none' });
    } else {
      // 新增商品
      StorageManager.create(STORAGE_KEYS.CART, {
        ...bookInfo,
        quantity: 1,
        addTime: Date.now()
      });
      wx.showToast({ title: '已加入购物车', icon: 'success' });
    }
  },

  // 立即购买
  buyNow() {
    wx.showModal({
      title: '确认购买',
      content: `《${this.data.bookInfo.title}》\n价格：¥${this.data.bookInfo.price}`,
      confirmColor: '#3399ff',
      success: (res) => {
        if (res.confirm) {
          // ✅ 生成订单
          const order = {
            id: Date.now(),
            items: [{ ...this.data.bookInfo, quantity: 1 }],
            totalPrice: this.data.bookInfo.price,
            status: '待支付',
            createTime: new Date().toLocaleString()
          };
          
          StorageManager.create(STORAGE_KEYS.ORDERS, order);
          wx.showToast({ title: '购买成功', icon: 'success' });
          
          // 跳转订单页
          setTimeout(() => {
            wx.navigateTo({ url: '/pages/orders/orders' });
          }, 1500);
        }
      }
    });
  },

  // 分享
  onShareAppMessage() {
    const { bookInfo } = this.data;
    return {
      title: bookInfo ? `推荐一本好书：${bookInfo.title}` : '智慧书城',
      path: bookInfo ? `/pages/bookDetail/bookDetail?id=${bookInfo.id}` : '/pages/index/index',
      imageUrl: bookInfo?.cover || ''
    };
  }
});
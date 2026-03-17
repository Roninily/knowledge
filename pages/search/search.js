// pages/search/search.js
const { StorageManager, STORAGE_KEYS } = require('../../utils/storage');
const API_BASE_URL = 'http://172.20.10.4:3869';

Page({
  data: {
    keyword: '',
    searchResult: [],
    isLoading: false,
    isSearched: false // 标记是否执行过搜索
  },

  onLoad() {
    // 页面加载时可以从首页缓存获取图书数据，加快首次搜索
    const pages = getCurrentPages();
    const indexPage = pages.find(p => p.route === 'pages/index/index');
    if (indexPage && indexPage.data.bookList) {
      this.allBooksCache = indexPage.data.bookList;
    }
  },

  // 输入框输入
  onInput(e) {
    this.setData({
      keyword: e.detail.value.trim()
    });
  },

  // 搜索按钮点击
  onSearch() {
    const { keyword } = this.data;
    if (!keyword) {
      wx.showToast({
        title: '请输入搜索关键词',
        icon: 'none'
      });
      return;
    }
    this.performSearch(keyword);
  },

  // 执行搜索（带缓存优化）
  performSearch(keyword) {
    this.setData({ isLoading: true, isSearched: true });
    
    wx.showLoading({ title: '搜索中...', mask: true });

    // 如果有缓存数据，先使用缓存搜索
    if (this.allBooksCache && this.allBooksCache.length > 0) {
      this.searchFromCache(keyword);
      return;
    }

    // 无缓存则请求API
    this.searchFromAPI(keyword);
  },

  // 从缓存搜索
  searchFromCache(keyword) {
    const result = this.filterBooks(this.allBooksCache, keyword);
    this.setData({ 
      searchResult: result,
      isLoading: false 
    });
    wx.hideLoading();
  },

  // 从API搜索
  searchFromAPI(keyword) {
    wx.request({
      url: `${API_BASE_URL}/api/books`,
      data: {
        page: 1,
        pageSize: 100 // 获取足够多的数据用于前端过滤
      },
      success: (res) => {
        if (res.data && res.data.code === 200) {
          const books = res.data.data || [];
          // 缓存数据供后续使用
          this.allBooksCache = books;
          const result = this.filterBooks(books, keyword);
          this.setData({ searchResult: result });
        } else {
          this.setData({ searchResult: [] });
        }
      },
      fail: (err) => {
        console.error('搜索失败:', err);
        wx.showToast({ title: '搜索失败', icon: 'error' });
        this.setData({ searchResult: [] });
      },
      complete: () => {
        this.setData({ isLoading: false });
        wx.hideLoading();
      }
    });
  },

  // 过滤图书
  filterBooks(books, keyword) {
    const lowerKeyword = keyword.toLowerCase();
    return books.filter(book => 
      book.title.toLowerCase().includes(lowerKeyword) || 
      book.author.toLowerCase().includes(lowerKeyword) || 
      book.description.toLowerCase().includes(lowerKeyword)
    );
  },

  // 跳转到图书详情
  onBookTap(e) {
    const { id } = e.currentTarget.dataset;
    if (id) {
      wx.navigateTo({
        url: `/pages/bookDetail/bookDetail?id=${id}`
      });
    }
  },

  // 图片加载失败处理
  onImageError(e) {
    const { index } = e.currentTarget.dataset;
    const defaultCover = '/images/default-book.png';
    this.setData({
      [`searchResult[${index}].cover`]: defaultCover
    });
  }
});
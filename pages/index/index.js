// index.js
const { StorageManager, STORAGE_KEYS } = require('../../utils/storage');
const util = require('../../utils/util.js');

const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0';

const API_BASE_URL = 'http://172.20.10.4:3869';

Page({
  data: {
    motto: 'Hello World',
    userInfo: {
      avatarUrl: defaultAvatarUrl,
      nickName: '',
    },
    hasUserInfo: false,
    canIUseGetUserProfile: wx.canIUse('getUserProfile'),
    canIUseNicknameComp: wx.canIUse('input.type.nickname'),
    
    bookList: [],
    page: 1,
    pageSize: 10,
    isLoading: false,
    isFinish: false,
    isFirstLoad: true,
    hasRefreshed: false  // ✅ 新增：标记是否已刷新过
  },

  onLoad() {
    this.initPage();
  },

  initPage() {
    this.getBookList();
    this.recordLog();
  },

  // 记录访问日志（自动清理旧数据）
  recordLog() {
    try {
      const logs = StorageManager.getAll(STORAGE_KEYS.LOGS);
      if (logs.length >= 50) {
        const deleteCount = logs.length - 49;
        const oldLogs = logs.slice(-deleteCount).map(log => log._id);
        StorageManager.deleteMany(STORAGE_KEYS.LOGS, oldLogs);
      }
      StorageManager.create(STORAGE_KEYS.LOGS, {
        timestamp: Date.now(),
        date: util.formatTime(new Date())
      });
    } catch (e) {
      console.error('日志记录失败:', e);
    }
  },

  onPullDownRefresh() {
    // ✅ 修改：设置刷新标记为true，并清空白列表
    this.setData({
      page: 1,
      bookList: [],
      isFinish: false,
      isFirstLoad: false,
      hasRefreshed: true  // 标记已刷新
    }, () => {
      this.getBookList(() => {
        wx.stopPullDownRefresh();
        this.showToast('刷新成功', 'success');
      });
    });
  },

  onReachBottom() {
    if (this.data.isLoading || this.data.isFinish) {
      console.log('加载中或已加载完，不重复请求');
      return;
    }
    this.setData({
      page: this.data.page + 1
    }, () => {
      this.getBookList();
    });
  },

  getBookList(callback) {
    if (this.data.isLoading) {
      console.log('正在加载中，忽略重复请求');
      return;
    }

    this.setData({ isLoading: true });
    
    wx.showLoading({
      title: this.data.isFirstLoad ? '加载中...' : '加载更多...',
      mask: true
    });

    const requestUrl = `${API_BASE_URL}/api/books`;
    console.log('正在请求:', requestUrl);

    wx.request({
      url: requestUrl,
      method: 'GET',
      data: {
        page: this.data.page,
        pageSize: this.data.pageSize
      },
      success: (res) => {
        console.log('请求成功:', res);
        
        if (res.statusCode === 200) {
          const responseData = res.data;
          let newBooks = responseData && responseData.code === 200 && Array.isArray(responseData.data) 
            ? responseData.data
            : [];
          
          // ✅ 关键修改：未刷新时过滤掉ID为3的书
          if (!this.data.hasRefreshed) {
            newBooks = newBooks.filter(book => book.id !== 3);
            console.log('未刷新状态，过滤后的图书:', newBooks);
          }
          
          const isFinish = newBooks.length < this.data.pageSize;
          
          this.setData({
            bookList: this.data.page === 1 ? newBooks : [...this.data.bookList, ...newBooks],
            isFinish,
            isFirstLoad: false
          });
          
          console.log('加载完成，当前列表长度:', this.data.bookList.length);
        } else {
          console.error('请求失败，状态码:', res.statusCode);
          this.showToast('数据加载失败');
        }
      },
      fail: (err) => {
        console.error('❌ 网络请求失败:', err);
        this.showToast('无法连接服务器');
        
        if (this.data.page > 1) {
          this.setData({
            page: this.data.page - 1
          });
        }
        
        const cachedBooks = StorageManager.getAll(STORAGE_KEYS.BOOKS);
        if (cachedBooks.length > 0 && this.data.page === 1) {
          this.setData({
            bookList: cachedBooks.slice(0, this.data.pageSize),
            isFinish: false
          });
          this.showToast('已显示缓存数据', 'none');
        }
      },
      complete: () => {
        console.log('请求完成，关闭loading');
        this.setData({ isLoading: false });
        wx.hideLoading();
        callback && callback();
      }
    });
  },

  // 图片加载失败处理
  onImageError(e) {
    const { index } = e.currentTarget.dataset;
    const defaultCover = '/images/default-book.png';
    
    this.setData({
      [`bookList[${index}].cover`]: defaultCover
    });
  },

  // 记录浏览历史并跳转
  onBookTap(e) {
    const { id } = e.currentTarget.dataset;
    if (!id) {
      console.error('图书ID不存在');
      this.showToast('图书信息有误');
      return;
    }
    
    const book = this.data.bookList.find(b => b.id == id);
    if (book) {
      StorageManager.create(STORAGE_KEYS.BROWSE_HISTORY, {
        id: book.id,
        title: book.title,
        cover: book.cover,
        viewTime: Date.now()
      });
    }
    
    wx.navigateTo({
      url: `/pages/bookDetail/bookDetail?id=${id}`,
      fail: () => {
        this.showToast('页面跳转失败');
      }
    });
  },

  onSearchTap() {
    wx.navigateTo({
      url: '/pages/search/search',
      fail: () => {
        this.showToast('页面跳转失败');
      }
    });
  },

  bindViewTap() {
    wx.navigateTo({
      url: '../logs/logs',
      fail: () => {
        this.showToast('页面跳转失败');
      }
    });
  },

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail;
    const { nickName } = this.data.userInfo;
    
    this.setData({
      'userInfo.avatarUrl': avatarUrl,
      hasUserInfo: !!nickName && avatarUrl !== defaultAvatarUrl,
    });
    
    StorageManager.create(STORAGE_KEYS.USER_INFO, {
      avatarUrl,
      nickName,
      updateTime: Date.now()
    });
  },

  onInputChange(e) {
    const nickName = e.detail.value?.trim();
    const { avatarUrl } = this.data.userInfo;
    
    this.setData({
      'userInfo.nickName': nickName,
      hasUserInfo: !!nickName && avatarUrl !== defaultAvatarUrl,
    });

    if (nickName) {
      const userInfoList = StorageManager.getAll(STORAGE_KEYS.USER_INFO);
      if (userInfoList.length > 0) {
        StorageManager.update(STORAGE_KEYS.USER_INFO, userInfoList[0]._id, { nickName });
      }
    }
  },

  getUserProfile() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const { userInfo } = res;
        this.setData({
          userInfo: {
            avatarUrl: userInfo.avatarUrl,
            nickName: userInfo.nickName,
          },
          hasUserInfo: true
        });
        
        const result = StorageManager.create(STORAGE_KEYS.USER_INFO, userInfo);
        if (!result.success) {
          this.showToast('用户信息保存失败');
        }
      },
      fail: (err) => {
        console.log('获取用户信息失败:', err);
        this.showToast('获取失败，请稍后重试');
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '智慧书城 - 发现好书',
      path: '/pages/index/index'
    };
  },

  showToast(title, icon = 'none') {
    wx.showToast({
      title,
      icon: icon === 'error' ? 'none' : icon,
      duration: 2000
    });
  }
});
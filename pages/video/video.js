// pages/video/video.js
const API_BASE_URL = 'http://172.20.10.4:3869';

Page({
  data: { videoList: [] },

  onLoad() {
    this.getVideoList();
  },

  formatVideoUrl(url) {
    if (!url) return '';
    return url.startsWith('/') ? `${API_BASE_URL}${url}` : url;
  },

  getVideoList() {
    wx.showLoading({ title: '加载中...', mask: true });

    wx.request({
      url: `${API_BASE_URL}/api/videos`,
      success: (res) => {
        if (res.data && res.data.code === 200) {
          const videoList = (res.data.data || []).map(video => ({
            ...video,
            videoUrl: this.formatVideoUrl(video.videoUrl)
          }));
          this.setData({ videoList });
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

  onVideoError(e) {
    console.error('播放错误:', e.detail.errMsg);
    this.showToast('视频无法播放');                                      
  },

  showToast(title) {
    wx.showToast({ title, icon: 'none' });
  }
});
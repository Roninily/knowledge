// pages/cart/cart.js
const { StorageManager, STORAGE_KEYS } = require('../../utils/storage');

Page({
  data: {
    cartItems: [],
    totalPrice: 0,
    selectedAll: false
  },

  onLoad() {
    this.loadCart();
  },

  // **查：加载购物车**
  loadCart() {
    const cartItems = StorageManager.getAll(STORAGE_KEYS.CART);
    this.setData({ cartItems });
    this.calculateTotal();
  },

  // **改：修改数量**
  changeQuantity(e) {
    const { id, action } = e.currentTarget.dataset;
    const cartItems = [...this.data.cartItems];
    const item = cartItems.find(i => i.id == id);
    
    if (item) {
      if (action === 'increase') {
        item.quantity += 1;
      } else if (action === 'decrease' && item.quantity > 1) {
        item.quantity -= 1;
      }
      
      StorageManager.update(STORAGE_KEYS.CART, id, { quantity: item.quantity });
      this.setData({ cartItems });
      this.calculateTotal();
    }
  },

  // **删：移除商品**
  removeItem(e) {
    const { id } = e.currentTarget.dataset;
    const result = StorageManager.delete(STORAGE_KEYS.CART, id);
    if (result.success) {
      this.loadCart();
      wx.showToast({ title: '已移除', icon: 'success' });
    }
  },

  // 计算总价
  calculateTotal() {
    const total = this.data.cartItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);
    this.setData({ totalPrice: total.toFixed(2) });
  },

  // **增：结算生成订单**
  checkout() {
    if (this.data.cartItems.length === 0) {
      wx.showToast({ title: '购物车为空', icon: 'none' });
      return;
    }

    // 创建订单
    const order = {
      id: Date.now(),
      items: [...this.data.cartItems],
      totalPrice: this.data.totalPrice,
      status: '待支付',
      createTime: new Date().toLocaleString()
    };

    // 保存到订单列表
    StorageManager.create(STORAGE_KEYS.ORDERS, order);
    
    // 清空购物车
    StorageManager.clear(STORAGE_KEYS.CART);
    
    wx.showModal({
      title: '订单创建成功',
      content: `订单号：${order.id}\n金额：¥${order.totalPrice}`,
      success: () => {
        wx.navigateTo({ url: '/pages/orders/orders' });
      }
    });
  }
});
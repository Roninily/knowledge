const fs = require('fs');
const express = require('express');
const app = express();

app.use(express.static('public'));
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  next();
});

const getData = (key) => {
  try {
    return JSON.parse(fs.readFileSync('./data.json', 'utf8'))[key] || [];
  } catch {
    return [];
  }
};

app.get('/api/books', (req, res) => {
  let books = getData('books');
  let page = parseInt(req.query.page) || 1;
  let pageSize = parseInt(req.query.pageSize) || 10;
  let start = (page - 1) * pageSize;
  res.setHeader('X-Total-Count', books.length);
  res.json({ code: 200, data: books.slice(start, start + pageSize) });
});

// ✅ 新增：单本图书详情接口
app.get('/api/books/:id', (req, res) => {
  const books = getData('books');
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (book) {
    res.json({ code: 200, data: book });
  } else {
    res.status(404).json({ code: 404, message: '图书不存在' });
  }
});

app.get('/api/categories', (req, res) => {
  res.json({ code: 200, data: getData('categories') });
});

app.get('/api/bookCovers', (req, res) => {
  res.json({ code: 200, data: getData('bookCovers') });
});

app.get('/api/videos', (req, res) => {
  res.json({ code: 200, data: getData('videos') });
});

app.listen(3869, '0.0.0.0', () => {
  console.log('✅ 服务器启动成功！');
  console.log('📱 手机访问地址：http://172.20.10.4:3869');
});
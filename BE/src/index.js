
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const userRouter = require('./routers/userRouter');
const blogRouter = require('./blog/blogRouter'); // 1. Import blogRouter
const countryRouter = require('./country/countryRouter')
const productRouter = require('./product/productRouter')
const categoryRouter = require('./category/categoryRouters')
const brandRouter = require('./brand/brandRouters')

const path = require('path');

const app = express();

BigInt.prototype.toJSON = function () {
  return this.toString(); // Hoặc dùng Number(this) nếu số không quá lớn
};
// Cho phép frontend gửi request đến API
app.use(cors());
// Đọc dữ liệu JSON trong request body
app.use(express.json());
// Đọc dữ liệu form thông thường
app.use(express.urlencoded({ extended: true }));

// Đăng ký các đường dẫn user
app.use('/api/admin/user', userRouter);

//BLOG
// Dùng '../uploads' nếu index.js nằm trong thư mục src/
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));


app.use('/api/admin/blog', blogRouter);

app.use('/api/admin/country',countryRouter)

app.use('/api/admin/product',productRouter)

app.use('/api/admin/category', categoryRouter);
app.use('/api/admin/brand', brandRouter);

// Kiểm tra serverad
app.get('/', (req, res) => {
    res.json({ message: 'API is running' });
});


app.listen(5000, () => {
    console.log('Server started at http://localhost:5000');
});
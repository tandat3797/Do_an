
const express = require('express');
const router = express.Router();

const productController = require('./productController');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

// GET: lấy danh sách tài khoản
router.get('/list', productController.getProducts);

// GET: lấy chi tiết sản phẩm để đổ vào form edit
router.get('/edit/:id', productController.getProductById);

// POST: cập nhật thông tin sản phẩm
router.post('/edit/:id', upload.array('image', 3), productController.updateProduct);

// SEARCH : tìm kiếm tên
router.get('/search', productController.searchUser);

// GET : Hiển thị 1 acc
router.get ('/show/:id', productController.getProductById)
// add thêm product
router.post('/add', upload.array('image',3), productController.addProduct);


router.delete("/delete/:id", productController.deleteProduct);


module.exports = router;

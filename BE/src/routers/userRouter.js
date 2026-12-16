const express = require('express');
const router = express.Router();

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const userController = require('../controllers/userController');

const { forgetPassword, resetPassword } = require('../controllers/authControllers');

// POST: gửi email khôi phục mật khẩu
router.post('/forget-password', forgetPassword);
// POST: reset mật khẩu
router.post('/reset-password/:token', resetPassword);

// POST: Đăng ký thông tin người dùng (dùng upload.none() để nhận form-data)
router.post('/register', upload.single('avatar'), userController.registerUser);

// POST: đăng nhập tài khoản (dùng upload.none() nếu bạn test login bằng form-data)
router.post('/login', userController.loginUser);

// GET: lấy danh sách tài khoản
router.get('/list', userController.getUsers);

// GET: lấy thông tin 1 người dùng
router.get('/show/:id', userController.getUserById);

// DELETE: xóa tài khoản
router.delete('/delete/:id', userController.deleteUser);

// Edit: chỉnh sửa thông tin tài khoản
router.put('/edit/:id', upload.array("avatar[]", 3), userController.updateUser);

module.exports = router;
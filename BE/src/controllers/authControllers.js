const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const sendEmail = require('../utils/sendEmail');

const prisma = new PrismaClient();

// 1. API nhận email và gửi link reset
const forgetPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: 'Email không tồn tại trong hệ thống.' });
    }

    // Tạo token ngẫu nhiên (32 bytes -> chuỗi hex)
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Mã hóa token trước khi lưu vào DB để tăng bảo mật
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Thời hạn token: 15 phút tính từ hiện tại
    const resetExpire = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { email },
      data: {
        resetPasswordToken: hashedToken,
        resetPasswordExpire: resetExpire,
      },
    });

    // Link trỏ về trang Frontend (kèm token gốc chưa hash)
    const resetUrl = 'http://localhost:3000/member/reset-password/' + resetToken;

    const message = `
      <h3>Yêu cầu đặt lại mật khẩu</h3>
      <p>Bạn đã yêu cầu đặt lại mật khẩu. Vui lòng nhấn vào đường dẫn bên dưới để tạo mật khẩu mới (link có hiệu lực trong 15 phút):</p>
      <a href="${resetUrl}" style="padding: 10px 15px; background: #0d6efd; color: #fff; text-decoration: none; border-radius: 5px;">Đặt lại mật khẩu</a>
      <p>Nếu bạn không yêu cầu thay đổi này, vui lòng bỏ qua email này.</p>
    `;

    await sendEmail({
      email: user.email,
      subject: 'Khôi phục mật khẩu tài khoản',
      html: message,
    });

    res.status(200).json({ message: 'Đã gửi link khôi phục mật khẩu vào email của bạn!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi gửi email, vui lòng thử lại sau.' });
  }
};

// 2. API kiểm tra token và lưu mật khẩu mới
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // Hash lại token nhận được từ URL để đối chiếu với DB
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Tìm user có token khớp VÀ chưa hết hạn (gt = greater than hiện tại)
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpire: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return res.status(400).json({ message: 'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.' });
    }

    // Mã hóa mật khẩu mới
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Cập nhật mật khẩu mới và xóa token cũ
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpire: null,
      },
    });

    res.status(200).json({ message: 'Đổi mật khẩu thành công! Bạn có thể đăng nhập ngay bây giờ.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi hệ thống khi đặt lại mật khẩu.' });
  }
};

module.exports = {
  forgetPassword,
  resetPassword,
};
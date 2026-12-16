
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        // 1. Lấy token từ Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                status: false,
                message: 'Bạn chưa đăng nhập'
            });
        }

        // 2. Tách token
        const token = authHeader.split(' ')[1];

        // 3. Giải mã và xác thực token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // 4. Gắn thông tin user vào request
        req.user = decoded;

        // 5. Cho phép chạy controller tiếp theo
        next();

    } catch (error) {
        console.error('Lỗi xác thực:', error.message);

        return res.status(401).json({
            status: false,
            message: 'Token không hợp lệ hoặc đã hết hạn'
        });
    }
};

module.exports = authMiddleware;

const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
const MAX_IMAGE_SIZE = 1 * 1024 * 1024; // 1MB
const MAX_AVATAR_COUNT = 3;

// Hàm chuyển đổi tất cả BigInt trong dữ liệu thành String
const convertBigIntToString = (data) => {
    return JSON.parse(
        JSON.stringify(data, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value
        )
    );
};

// Chuyển dữ liệu ảnh trong database thành mảng
const parseImages = (rawImages) => {
    if (!rawImages) return [];

    if (Array.isArray(rawImages)) return rawImages;

    if (typeof rawImages === 'string') {
        try {
            const parsed = JSON.parse(rawImages);
            return Array.isArray(parsed) ? parsed : [rawImages];
        } catch {
            return rawImages.trim() ? [rawImages] : [];
        }
    }

    return [];
};

// Chuẩn hóa đường dẫn file trong thư mục uploads (dùng dấu / thống nhất)
const normalizeUploadPath = (imageName) => {
    if (!imageName) return '';
    let cleanName = String(imageName).replace(/\\/g, '/').replace(/^\/+/, '');
    if (!cleanName.startsWith('uploads/')) {
        cleanName = path.posix.join('uploads', cleanName);
    }
    return cleanName;
};

// Xóa file ảnh khỏi thư mục uploads
const deleteImageFile = async (imageName) => {
    try {
        const cleanName = normalizeUploadPath(imageName);
        if (!cleanName) return;

        const uploadDir = path.resolve(process.cwd(), 'uploads');
        const filePath = path.resolve(process.cwd(), cleanName);

        // Chỉ cho phép xóa file nằm bên trong thư mục uploads
        if (!filePath.startsWith(uploadDir + path.sep)) return;

        if (fs.existsSync(filePath)) {
            await fs.promises.unlink(filePath);
        }
    } catch (error) {
        console.error('Lỗi xóa ảnh:', error);
    }
};

// Kiểm tra danh sách file upload (định dạng & dung lượng)
const validateUploadedFiles = (files) => {
    for (const file of files) {
        if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
            return 'Ảnh tải lên phải là định dạng hợp lệ (jpg, jpeg, png, webp)';
        }
        if (file.size > MAX_IMAGE_SIZE) {
            return 'Dung lượng mỗi ảnh phải nhỏ hơn hoặc bằng 1MB';
        }
    }
    return null;
};

// API lấy danh sách tài khoản
const getUsers = async (req, res) => {
    try {
        const users = await userModel.getUsers();
        const formattedUsers = users.map((user) => ({
            ...user,
            id: user.id.toString(),
        }));

        return res.status(200).json({
            message: 'Lấy danh sách tài khoản thành công',
            data: formattedUsers,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Lỗi lấy danh sách tài khoản',
        });
    }
};

// API đăng ký tài khoản
const registerUser = async (req, res) => {
    const avatarFile = req.file;

    try {
        const { name, email, password, phone, address, id_country } = req.body || {};

        if (
            typeof name !== 'string' || !name.trim() ||
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password ||
            typeof phone !== 'string' || !phone.trim() ||
            typeof address !== 'string' || !address.trim() ||
            id_country === undefined || id_country === null || String(id_country).trim() === '' ||
            !avatarFile
        ) {
            if (avatarFile?.path) await deleteImageFile(avatarFile.path);
            return res.status(400).json({
                message: 'Vui lòng nhập đầy đủ thông tin (bao gồm cả avatar)',
            });
        }

        const fileError = validateUploadedFiles([avatarFile]);
        if (fileError) {
            await deleteImageFile(avatarFile.path);
            return res.status(400).json({ message: fileError });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone.trim();
        const normalizedAddress = address.trim();
        const avatarPath = avatarFile.path.replace(/\\/g, '/');

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(normalizedEmail)) {
            await deleteImageFile(avatarPath);
            return res.status(400).json({
                message: 'Email không đúng định dạng',
            });
        }

        if (password.length < 8) {
            await deleteImageFile(avatarPath);
            return res.status(400).json({
                message: 'Mật khẩu phải có ít nhất 8 ký tự',
            });
        }

        const countryId = Number(id_country);
        if (!Number.isSafeInteger(countryId) || countryId <= 0) {
            await deleteImageFile(avatarPath);
            return res.status(400).json({
                message: 'id_country không hợp lệ',
            });
        }

        const existingUser = await userModel.checkEmail(normalizedEmail);
        if (existingUser) {
            await deleteImageFile(avatarPath);
            return res.status(409).json({
                message: 'Email đã được sử dụng',
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.createUser({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
            phone: normalizedPhone,
            address: normalizedAddress,
            id_country: countryId,
            avatar: avatarPath,
            level: 0,
        });

        return res.status(201).json({
            message: 'Đăng ký tài khoản thành công',
            data: convertBigIntToString({
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                address: user.address,
                avatar: user.avatar,
                level: user.level,
                id_country: user.id_country,
            }),
        });
    } catch (error) {
        console.error('Register error:', error);
        if (avatarFile?.path) await deleteImageFile(avatarFile.path);

        if (error.code === 'P2002' || error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email đã được sử dụng',
            });
        }

        return res.status(500).json({
            message: 'Lỗi server khi đăng ký tài khoản',
        });
    }
};

// API đăng nhập tài khoản
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                message: 'Vui lòng nhập email và password',
            });
        }

        const user = await userModel.loginUser(email.trim().toLowerCase());
        if (!user) {
            return res.status(401).json({
                message: 'Email hoặc mật khẩu không chính xác',
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Email hoặc mật khẩu không chính xác',
            });
        }

        const token = jwt.sign(
            {
                userId: user.id.toString(),
                email: user.email,
            },
            process.env.JWT_SECRET || 'do_an_jwt_secret_key_2026',
            {
                expiresIn: '5h',
            }
        );

        return res.status(200).json(
            convertBigIntToString({
                message: 'Đăng nhập thành công',
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    address: user.address,
                    id_country: user.id_country,
                },
            })
        );
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            message: 'Lỗi server',
        });
    }
};

// Lấy thông tin 1 người dùng
const getUserById = async (req, res) => {
    try {
        const id = req.params.id;

        if (!/^\d+$/.test(id) || BigInt(id) <= 0n) {
            return res.status(400).json({
                status: false,
                message: 'ID tài khoản không hợp lệ',
            });
        }

        const user = await userModel.getUserById(BigInt(id));
        if (!user) {
            return res.status(404).json({
                status: false,
                message: 'Không tìm thấy tài khoản',
            });
        }

        return res.status(200).json({
            status: true,
            message: 'Lấy thông tin tài khoản thành công',
            data: convertBigIntToString(user),
        });
    } catch (error) {
        console.error('Lỗi getUserById:', error);
        return res.status(500).json({
            status: false,
            message: 'Lỗi server khi lấy thông tin tài khoản',
        });
    }
};

// Xóa người dùng
const deleteUser = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'ID tài khoản không hợp lệ' });
        }
        await userModel.deleteUser(id);
        return res.json({ message: 'User deleted' });
    } catch (error) {
        console.error('Lỗi deleteUser:', error);
        return res.status(500).json({ message: 'Lỗi xóa tài khoản' });
    }
};

// Cập nhật thông tin người dùng
const updateUser = async (req, res) => {
    const uploadedFiles = Array.isArray(req.files) ? req.files : [];

    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            for (const file of uploadedFiles) await deleteImageFile(file.path);
            return res.status(400).json({
                status: false,
                message: 'ID tài khoản không hợp lệ',
            });
        }

        const fileError = validateUploadedFiles(uploadedFiles);
        if (fileError) {
            for (const file of uploadedFiles) await deleteImageFile(file.path);
            return res.status(400).json({
                status: false,
                message: fileError,
            });
        }

        const currentUser = await userModel.getUserById(BigInt(id));
        if (!currentUser) {
            for (const file of uploadedFiles) await deleteImageFile(file.path);
            return res.status(404).json({
                status: false,
                message: 'Không tìm thấy người dùng',
            });
        }

        const body = req.body || {};
        const updateData = {};

        if (typeof body.name === 'string' && body.name.trim()) {
            updateData.name = body.name.trim();
        }

        if (typeof body.email === 'string' && body.email.trim()) {
            const email = body.email.trim().toLowerCase();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                for (const file of uploadedFiles) await deleteImageFile(file.path);
                return res.status(400).json({
                    status: false,
                    message: 'Email không đúng định dạng',
                });
            }
            updateData.email = email;
        }

        if (typeof body.phone === 'string') {
            updateData.phone = body.phone.trim();
        }

        if (typeof body.address === 'string') {
            updateData.address = body.address.trim();
        }

        if (
            body.id_country !== undefined &&
            body.id_country !== null &&
            String(body.id_country).trim() !== ''
        ) {
            const countryId = Number(body.id_country);
            if (!Number.isSafeInteger(countryId) || countryId <= 0) {
                for (const file of uploadedFiles) await deleteImageFile(file.path);
                return res.status(400).json({
                    status: false,
                    message: 'id_country không hợp lệ',
                });
            }
            updateData.id_country = countryId;
        }

        if (typeof body.password === 'string' && body.password.trim()) {
            if (body.password.length < 8) {
                for (const file of uploadedFiles) await deleteImageFile(file.path);
                return res.status(400).json({
                    status: false,
                    message: 'Mật khẩu phải có ít nhất 8 ký tự',
                });
            }
            updateData.password = await bcrypt.hash(body.password, 10);
        }

        // -----------------------------------
        // XỬ LÝ THAY THẾ ẢNH
        // -----------------------------------
        const oldImages = parseImages(currentUser.avatar).map((img) =>
            typeof img === 'string' ? img : img.name || img.url || ''
        ).filter(Boolean);

        let checkedImages = body.avatarCheckBox || [];
        if (!Array.isArray(checkedImages)) {
            checkedImages = checkedImages ? [checkedImages] : [];
        }
        checkedImages = checkedImages.map(String);

        // Nếu người dùng tải ảnh mới nhưng không tick ảnh cũ nào, tự động thay thế ảnh cũ đầu tiên
        if (uploadedFiles.length > 0 && checkedImages.length === 0 && oldImages.length > 0) {
            checkedImages = oldImages.slice(0, uploadedFiles.length);
        }

        const checkedNormalizedSet = new Set(checkedImages.map(normalizeUploadPath));

        const remainingImages = oldImages.filter(
            (img) => !checkedNormalizedSet.has(normalizeUploadPath(img))
        );

        const newImages = uploadedFiles.map((file) =>
            file.path.replace(/\\/g, '/')
        );

        const finalImages = [...remainingImages, ...newImages];

        if (finalImages.length > MAX_AVATAR_COUNT) {
            for (const file of uploadedFiles) await deleteImageFile(file.path);
            return res.status(400).json({
                status: false,
                message: `Tổng số ảnh không được vượt quá ${MAX_AVATAR_COUNT}`,
            });
        }

        if (uploadedFiles.length > 0 || checkedImages.length > 0) {
            updateData.avatar = JSON.stringify(finalImages);
        }

        // -----------------------------------
        // LƯU DATABASE
        // -----------------------------------
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                status: false,
                message: 'Không có dữ liệu nào được gửi để cập nhật',
            });
        }

        const updatedUser = await userModel.updateUser(id, updateData);
        if (!updatedUser) {
            for (const file of uploadedFiles) await deleteImageFile(file.path);
            return res.status(404).json({
                status: false,
                message: 'Không tìm thấy người dùng để cập nhật',
            });
        }

        // Chỉ xóa file cũ sau khi cập nhật DB thành công
        for (const oldImg of oldImages) {
            if (checkedNormalizedSet.has(normalizeUploadPath(oldImg))) {
                await deleteImageFile(oldImg);
            }
        }

        return res.status(200).json(
            convertBigIntToString({
                status: true,
                message: 'Cập nhật thông tin thành công',
                user: updatedUser,
            })
        );
    } catch (error) {
        console.error('Lỗi updateUser:', error);

        for (const file of uploadedFiles) {
            await deleteImageFile(file.path);
        }

        if (error.code === 'P2025') {
            return res.status(404).json({
                status: false,
                message: 'Không tìm thấy người dùng để cập nhật',
            });
        }

        if (error.code === 'P2002' || error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                status: false,
                message: 'Email đã được sử dụng',
            });
        }

        return res.status(500).json({
            status: false,
            message: 'Lỗi server khi cập nhật thông tin tài khoản',
        });
    }
};

module.exports = {
    getUsers,
    registerUser,
    loginUser,
    getUserById,
    deleteUser,
    updateUser,
};
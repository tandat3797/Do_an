
const userModel = require('../models/userModel');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ==========================================
// HÀM HỖ TRỢ
// ==========================================

// Chuyển toàn bộ BigInt thành String
const convertBigIntToString = (data) => {
    return JSON.parse(
        JSON.stringify(data, (key, value) =>
            typeof value === 'bigint'
                ? value.toString()
                : value
        )
    );
};

// Chuyển dữ liệu ảnh về mảng
const parseImages = (image) => {
    if (!image) return [];

    try {
        const parsed = JSON.parse(image);

        if (Array.isArray(parsed)) {
            return parsed;
        }

        return [parsed];
    } catch {
        // Hỗ trợ dữ liệu cũ lưu bằng dấu phẩy
        return image.includes(',')
            ? image.split(',').filter(Boolean)
            : [image];
    }
};

// Chuẩn hóa danh sách ảnh cần xóa
const normalizeImageDelete = (value) => {
    if (!value) return [];

    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === 'string') {
        try {
            const parsed = JSON.parse(value);

            return Array.isArray(parsed)
                ? parsed
                : [parsed];
        } catch {
            return [value];
        }
    }

    return [];
};

// Kiểm tra số hợp lệ
const isValidNumber = (value) => {
    return value !== '' &&
        value !== null &&
        value !== undefined &&
        Number.isFinite(Number(value));
};

// ==========================================
// 1. API LẤY DANH SÁCH SẢN PHẨM
// ==========================================

const getProducts = async (req, res) => {
    try {
        const products = await prisma.product.findMany();

        return res.status(200).json({
            status: true,
            message: 'Lấy danh sách sản phẩm thành công',
            data: convertBigIntToString(products)
        });

    } catch (error) {
        console.error('Lỗi getProducts:', error);

        return res.status(500).json({
            status: false,
            message: 'Lỗi lấy danh sách sản phẩm',
            error: error.message
        });
    }
};

// ==========================================
// 2. API LẤY CHI TIẾT SẢN PHẨM
// ==========================================

const getProductById = async (req, res) => {
    try {
        const id = req.params.id;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                status: false,
                message: 'ID sản phẩm không hợp lệ'
            });
        }

        const product = await prisma.product.findUnique({
            where: {
                id: BigInt(id)
            }
        });

        if (!product) {
            return res.status(404).json({
                status: false,
                message: 'Không tìm thấy sản phẩm'
            });
        }

        return res.status(200).json({
            status: true,
            message: 'Lấy chi tiết sản phẩm thành công',
            data: convertBigIntToString(product)
        });

    } catch (error) {
        console.error('Lỗi getProductById:', error);

        return res.status(500).json({
            status: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

// ==========================================
// 3. API THÊM SẢN PHẨM
// ==========================================

const addProduct = async (req, res) => {
    try {
        const {
            id_category,
            id_brand,
            id_user,
            name,
            price,
            web_id,
            status,
            sale,
            condition,
            detail,
            company_profile,
            highlight,
            active,
            qty
        } = req.body || {};

        const files = req.files || [];

        console.log('BODY:', req.body);
        console.log('FILES:', files);

        // Kiểm tra thông tin bắt buộc
        if (
            !name ||
            !isValidNumber(price) ||
            !isValidNumber(id_category) ||
            !isValidNumber(id_brand) ||
            files.length === 0
        ) {
            return res.status(400).json({
                status: false,
                message: 'Vui lòng nhập đầy đủ tên, giá, danh mục, thương hiệu và hình ảnh'
            });
        }

        // Kiểm tra số lượng ảnh
        if (files.length > 3) {
            return res.status(400).json({
                status: false,
                message: 'Chỉ được upload tối đa 3 hình ảnh'
            });
        }

        // Kiểm tra số hợp lệ
        const numericFields = [
            ['price', price],
            ['id_category', id_category],
            ['id_brand', id_brand],
            ['qty', qty === undefined || qty === '' ? 0 : qty]
        ];

        for (const [field, value] of numericFields) {
            if (!isValidNumber(value)) {
                return res.status(400).json({
                    status: false,
                    message: `${field} không hợp lệ`
                });
            }
        }

        // Lấy tên các file ảnh
        const imageNames = files.map(file => file.filename);

        // Tạo sản phẩm
        const newProduct = await prisma.product.create({
            data: {
                id_category: Number(id_category),
                id_brand: Number(id_brand),

                // id_user trong database là VARCHAR
                id_user: String(id_user || '1'),

                name: String(name),

                // Lưu ảnh dưới dạng JSON
                image: JSON.stringify(imageNames),

                price: Number(price),

                web_id: web_id || null,

                status: isValidNumber(status)
                    ? Number(status)
                    : 0,

                sale: isValidNumber(sale)
                    ? Number(sale)
                    : 0,

                condition: condition || null,

                detail: detail || '',

                company_profile: String(company_profile || '0'),

                highlight: isValidNumber(highlight)
                    ? Number(highlight)
                    : 0,

                active: isValidNumber(active)
                    ? Number(active)
                    : 0,

                qty: Number(qty || 0)
            }
        });

        return res.status(201).json({
            status: true,
            message: 'Thêm sản phẩm thành công',
            data: convertBigIntToString(newProduct)
        });

    } catch (error) {
        console.error('Lỗi addProduct:', error);

        return res.status(500).json({
            status: false,
            message: 'Lỗi server khi thêm sản phẩm',
            error: error.message
        });
    }
};

// ==========================================
// 4. API CẬP NHẬT SẢN PHẨM
// ==========================================

const updateProduct = async (req, res) => {
    try {
        const id = req.params.id;
        const body = req.body || {};
        const files = req.files || [];

        console.log('UPDATE BODY:', body);
        console.log('UPDATE FILES:', files);

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                status: false,
                message: 'ID sản phẩm không hợp lệ'
            });
        }

        // Tìm sản phẩm hiện tại
        const product = await prisma.product.findUnique({
            where: {
                id: BigInt(id)
            }
        });

        if (!product) {
            return res.status(404).json({
                status: false,
                message: 'Không tìm thấy sản phẩm'
            });
        }

        // Lấy ảnh cũ
        const oldImages = parseImages(product.image);

        // Lấy danh sách ảnh muốn xóa
        const imageDelete = normalizeImageDelete(
            body.imageDelete
        );

        // Giữ lại ảnh cũ không bị xóa
        const imageRemain = oldImages.filter(
            image => !imageDelete.includes(image)
        );

        // Lấy ảnh mới
        const imageNew = files.map(
            file => file.filename
        );

        // Gộp ảnh cũ và ảnh mới
        const imageUpdate = [
            ...imageRemain,
            ...imageNew
        ];

        // Kiểm tra số lượng ảnh
        if (imageUpdate.length > 3) {
            return res.status(400).json({
                status: false,
                message: 'Tổng số hình ảnh không được vượt quá 3'
            });
        }

        // Tạo object dữ liệu cập nhật
        const data = {};

        if (body.name !== undefined) {
            if (!String(body.name).trim()) {
                return res.status(400).json({
                    status: false,
                    message: 'Tên sản phẩm không được để trống'
                });
            }

            data.name = String(body.name);
        }

        if (body.price !== undefined) {
            if (!isValidNumber(body.price)) {
                return res.status(400).json({
                    status: false,
                    message: 'Giá sản phẩm không hợp lệ'
                });
            }

            data.price = Number(body.price);
        }

        if (body.id_category !== undefined) {
            if (!isValidNumber(body.id_category)) {
                return res.status(400).json({
                    status: false,
                    message: 'Danh mục không hợp lệ'
                });
            }

            data.id_category = Number(body.id_category);
        }

        if (body.id_brand !== undefined) {
            if (!isValidNumber(body.id_brand)) {
                return res.status(400).json({
                    status: false,
                    message: 'Thương hiệu không hợp lệ'
                });
            }

            data.id_brand = Number(body.id_brand);
        }

        if (body.status !== undefined) {
            if (!isValidNumber(body.status)) {
                return res.status(400).json({
                    status: false,
                    message: 'Trạng thái không hợp lệ'
                });
            }

            data.status = Number(body.status);
        }

        if (body.sale !== undefined) {
            if (!isValidNumber(body.sale)) {
                return res.status(400).json({
                    status: false,
                    message: 'Sale không hợp lệ'
                });
            }

            data.sale = Number(body.sale);
        }

        if (body.condition !== undefined) {
            data.condition = body.condition || null;
        }

        if (body.detail !== undefined) {
            data.detail = body.detail;
        }

        if (body.company_profile !== undefined) {
            data.company_profile = String(body.company_profile);
        }

        if (body.highlight !== undefined) {
            if (!isValidNumber(body.highlight)) {
                return res.status(400).json({
                    status: false,
                    message: 'Highlight không hợp lệ'
                });
            }

            data.highlight = Number(body.highlight);
        }

        if (body.active !== undefined) {
            if (!isValidNumber(body.active)) {
                return res.status(400).json({
                    status: false,
                    message: 'Active không hợp lệ'
                });
            }

            data.active = Number(body.active);
        }

        if (body.qty !== undefined) {
            if (!isValidNumber(body.qty)) {
                return res.status(400).json({
                    status: false,
                    message: 'Số lượng sản phẩm không hợp lệ'
                });
            }

            data.qty = Number(body.qty);
        }

        if (body.web_id !== undefined) {
            data.web_id = body.web_id || null;
        }

        // Chỉ cập nhật ảnh khi có thao tác xóa hoặc thêm ảnh
        if (
            body.imageDelete !== undefined ||
            imageNew.length > 0
        ) {
            data.image = JSON.stringify(imageUpdate);
        }

        // Cập nhật database
        const result = await prisma.product.update({
            where: {
                id: BigInt(id)
            },
            data
        });

        return res.status(200).json({
            status: true,
            message: 'Cập nhật sản phẩm thành công',
            data: convertBigIntToString(result)
        });

    } catch (error) {
        console.error('Lỗi updateProduct:', error);

        return res.status(500).json({
            status: false,
            message: 'Lỗi server khi cập nhật sản phẩm',
            error: error.message
        });
    }
};


// ==========================================
// 6. API TÌM KIẾM NGƯỜI DÙNG
// ==========================================

const searchUser = async (req, res) => {
    try {
        const name = req.query.name?.trim();

        if (!name) {
            return res.status(400).json({
                status: false,
                message: 'Vui lòng nhập tên người dùng cần tìm'
            });
        }

        const users = await userModel.searchUser(name);

        return res.status(200).json({
            status: true,
            message: 'Tìm kiếm người dùng thành công',
            data: convertBigIntToString(users)
        });

    } catch (error) {
        console.error('Lỗi searchUser:', error);

        return res.status(500).json({
            status: false,
            message: 'Lỗi server khi tìm kiếm người dùng',
            error: error.message
        });
    }
};
const deleteProduct = async (req, res) => {
    try {
        const id = Number(req.params.id);

        await prisma.product.delete({
            where: {
                id: id
            }
        });

        return res.status(200).json({
            success: true,
            message: "Xóa sản phẩm thành công"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Lỗi khi xóa sản phẩm"
        });
    }
};
// ==========================================
// EXPORT
// ==========================================


module.exports = {
    getProducts,
    getProductById,
    addProduct,
    updateProduct,
    searchUser,
    deleteProduct
};

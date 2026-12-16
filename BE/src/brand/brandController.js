const brandModel = require('./brandModel');

// Lấy danh sách Brand
const getBrands = async (req, res) => {
    try {
        const data = await brandModel.getBrands();

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách Brand thành công',
            data: data
        });

    } catch (error) {
        console.error('Lỗi getBrands:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};

// Thêm Brand mới
const addBrand = async (req, res) => {
    try {
        const name = req.body?.name;

        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập tên Brand'
            });
        }

        const newBrand = await brandModel.addBrand(name.trim());

        return res.status(201).json({
            success: true,
            message: 'Thêm Brand thành công',
            data: newBrand
        });

    } catch (error) {
        console.error('Lỗi addBrand:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi server khi thêm Brand',
            error: error.message
        });
    }
};

module.exports = {
    getBrands,
    addBrand
};
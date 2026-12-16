const categoryModel = require('./categoryModel');

// Lấy danh sách Category
const getCategories = async (req, res) => {
    try {
        const data = await categoryModel.getCategories();

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách Category thành công',
            data: data
        });

    } catch (error) {
        console.error('Lỗi getCategories:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi server',
            error: error.message
        });
    }
};
const addCategory = async (req, res) => {
    try {
        const name = req.body?.name;

        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập tên Category'
            });
        }

        const newBrand = await categoryModel.addCategory(name.trim());

        return res.status(201).json({
            success: true,
            message: 'Thêm Category thành công',
            data: newBrand
        });

    } catch (error) {
        console.error('Lỗi addBrand:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi server khi thêm Category',
            error: error.message
        });
    }
};
module.exports = {
    getCategories,
    addCategory
};
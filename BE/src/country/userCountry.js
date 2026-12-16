const userCountry = require('./countryModel');

// GET: Lấy danh sách country
const getContries = async (req, res) => {
    try {
        const countries = await userCountry.getCountries();

        return res.status(200).json({
            message: 'Lấy danh sách country thành công',
            data: countries
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Lỗi lấy danh sách country'
        });
    }
};

// PUT: Cập nhật country
const updateCountries = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID country không hợp lệ'
            });
        }

        const { name } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Tên country không hợp lệ'
            });
        }

        const result = await userCountry.updateCountries(id, {
            name: name.trim()
        });

        return res.status(200).json({
            message: 'Cập nhật country thành công',
            data: result
        });
    } catch (error) {
        console.error(error);

        if (error.code === 'P2025') {
            return res.status(404).json({
                message: 'Không tìm thấy country'
            });
        }

        return res.status(500).json({
            message: 'Lỗi cập nhật country'
        });
    }
};

// DELETE: Xóa country
const deleteContry = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID country không hợp lệ'
            });
        }

        await userCountry.deleteCountries(id);

        return res.status(200).json({
            message: 'Xóa country thành công'
        });
    } catch (error) {
        console.error(error);

        if (error.code === 'P2025') {
            return res.status(404).json({
                message: 'Không tìm thấy country'
            });
        }

        return res.status(500).json({
            message: 'Lỗi xóa country'
        });
    }
};

const createCountry = async (req, res) => {
    try {
        const { name } = req.body;
        const result = await userCountry.createCountry({ name: name.trim() });

        return res.status(201).json({
            message: 'Tạo country thành công',
            data: result
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Lỗi tạo country'
        });
    } 
}

module.exports = {
    getContries,
    deleteContry,
    updateCountries,
    createCountry
};
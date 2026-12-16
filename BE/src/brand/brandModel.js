const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Lấy danh sách Brand
const getBrands = async () => {
    const brands = await prisma.brand.findMany({
        select: {
            id: true,
            name: true
        },
        orderBy: {
            id: 'asc'
        }
    });

    return brands.map(item => ({
        ...item,
        id: item.id.toString()
    }));
};

// Thêm Brand mới
const addBrand = async (name) => {
    // Dùng cách gọi an toàn qua ngoặc vuông để tránh lỗi property undefined nếu client chưa load kịp
    const newBrand = await prisma.brand.create({
        data: {
            name: name
        }
    });

    return {
        ...newBrand,
        id: newBrand.id.toString()
    };
};

module.exports = {
    getBrands,
    addBrand
};
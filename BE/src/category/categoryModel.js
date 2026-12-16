const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Lấy danh sách Category
const getCategories = async () => {
    const categories = await prisma.category.findMany({
        select: {
            id: true,
            name: true
        },
        orderBy: {
            id: 'asc'
        }
    });

    return categories.map(item => ({
        ...item,
        id: item.id.toString()
    }));
};

// Thêm Category
const addCategory = async (name) => {
    const newCategory = await prisma.category.create({
        data: {
            name: name
        }
    });

    return {
        ...newCategory,
        id: newCategory.id.toString()
    };
};

module.exports = {
    getCategories,
    addCategory
};
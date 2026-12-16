const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Lấy danh sách country
const getCountries = async () => {
    return await prisma.country.findMany({
        select: {
            id: true,
            id_country: true
        }
    });
};

// Xóa country theo ID
const deleteCountries = async (id) => {
    return await prisma.country.delete({
        where: { id }
    });
};

// Cập nhật country theo ID
const updateCountries = async (id, data) => {
    return await prisma.country.update({
        where: { id },
        data
    });
};

const createCountry = async (data) => {
    return await prisma.country.create({
        data
    });
}   
module.exports = {
    getCountries,
    deleteCountries,
    updateCountries,
    createCountry
};
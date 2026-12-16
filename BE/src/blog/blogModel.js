
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Lấy danh sách Blog
const getUsersBlog = async () => {
    return await prisma.blog.findMany()
};
// Lấy chi tiết Blog
const getBlogById = async (id) => {
    return await prisma.blog.findUnique({
        where: { 
            id: BigInt(id) 
        }
    });
};

// Thêm Blog
const addBlog = async (data) => {
    return await prisma.blog.create({
        data
    });
};

const updateBlog = async (id, data) => {
    return await prisma.blog.update({
        where: { id }, data })
}
const deleteBlog = async (id) => {
    return await prisma.blog.delete({
        where: { id }
    });
}


module.exports = {
    getUsersBlog, 
    getBlogById,
    addBlog,
    updateBlog,
    deleteBlog
};
        

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Lấy thông tin một người dùng
const getProductById = async (id) => {
  return prisma.user.findUnique({
    where: {
      id: id,
    },
  });
};

// Lấy danh sách tài khoản
const getProducts = async () => {
    return await prisma.product.findMany({
        select: {
            id_category: true,
            id_brand: true,
            name: true,
            price:true,
            web_id:true,
            status: "true",     // 0: new, 1: sale (hoặc tùy chỉnh)
            sale: true,
            condition:true,
            detail:true,        
            company_profile:true,
            highlight:true,
            active:true,
        },
    });
};

// Kiểm tra email đã tồn tại chưa
const checkEmail = async (email) => {
    return await prisma.user.findUnique({
        where: { email },
    });
};

// Thêm tài khoản mới
const createUser = async (data) => {
    return await prisma.user.create({
        data: {
            name: data.name,
            email: data.email,
            password: data.password,
            phone: data.phone,
            address: data.address,
            id_country: data.id_country,
            avatar: data.avatar || null,
            level: 0,
        },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            address: true,
            id_country: true,
            avatar: true,
            level: true,
        },
    });
};

const loginUser = async (email) => {
    return await prisma.user.findUnique({
        where: {
            email: email
        }
    });
};

const deleteProduct = async (id) => {
    return await prisma.user.delete({where: {id: id}});
};

const updateUser = async (id,data) =>{
    return prisma.user.update({ where:{id} , data })
}

// Thêm sản phẩm mới vào database
const createProduct = async (data) => {
    return await prisma.product.create({
        data: {
            id_category: BigInt(data.id_category), // Schema là BigInt
            id_brand: BigInt(data.id_brand),       // Schema là BigInt
            id_user: String(data.id_user || '1'),  // Thêm id_user vì schema bắt buộc
            name: data.name,
            image: data.image || '',               // Thiếu image trong code cũ (schema bắt buộc String)
            price: parseInt(data.price, 10),
            web_id: data.web_id || null,
            status: data.status !== undefined ? parseInt(data.status, 10) : 0,         // Kiểu Int
            sale: data.sale !== undefined ? parseInt(data.sale, 10) : 0,               // Kiểu Int
            condition: data.condition || null,
            detail: data.detail || '',
            company_profile: data.company_profile || "0",
            highlight: data.highlight !== undefined ? parseInt(data.highlight, 10) : 0, // Kiểu Int
            active: data.active !== undefined ? parseInt(data.active, 10) : 0,          // Kiểu Int
            qty: data.qty,
        },
    });
};
module.exports = {
    getProductById,
    getProducts,
    checkEmail,
    createUser,
    loginUser,
    deleteProduct,
    updateUser,
    createProduct
    
};


const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Lấy thông tin một người dùng
const getUserById = async (id) => {
  return prisma.user.findUnique({
    where: {
      id: id,
    },
  });
};

// Lấy danh sách tài khoản
const getUsers = async () => {
    return await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            address: true,
            id_country: true,
            level: true,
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

const deleteUser = async (id) => {
    return await prisma.user.delete({where: {id: id}});
};

const updateUser = async (id,data) =>{
    return prisma.user.update({ where:{id} , data })
}

const searchUser = async (name) => {
    return await prisma.user.findMany({
        where: {
            name: {
                contains: name
            }
        },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            address: true,
            id_country: true,
            level: true
        }
    });
};
module.exports = {
    getUserById,
    getUsers,
    checkEmail,
    createUser,
    loginUser,
    deleteUser,
    updateUser,
    searchUser
};

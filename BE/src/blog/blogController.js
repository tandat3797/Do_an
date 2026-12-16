const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const blogModel = require('./blogModel');

// Hàm tiện ích chuyển đổi BigInt sang String (để tránh lỗi JSON khi trả về dữ liệu có kiểu BigInt)
const convertBigIntToString = (obj) => {
    return JSON.parse(JSON.stringify(obj, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
    ));
};

// Handler xử lý thêm mới (add) Blog 
const addBlog = async (req, res) => {
    try {
        const { title, content, description } = req.body;

        const image = req.file
            ? req.file.path
            : (req.body.image || null);

        if (!title) {
            return res.status(400).json({
                status: false,
                message: 'Tiêu đề không được để trống'
            });
        }

        const newBlog = await blogModel.addBlog({
            title,
            content: content || null,
            description: description || null,
            image
        });

        return res.status(201).json({
            status: true,
            message: 'Thêm Blog thành công',
            data: {
                ...newBlog,
                id: newBlog.id.toString()
            }
        });

    } catch (error) {
        console.error('Lỗi addBlog:', error);

        return res.status(500).json({
            status: false,
            message: 'Lỗi server'
        });
    }
};

// Cập nhật thông tin blog
const updateBlog = async (req, res)=> {
    try {
        const id = parseInt(req.params.id, 10);

        if(!Number.isSafeInteger(id) || id <= 0){
            return res.status(400).json({
                message: 'ID blog không hợp lệ'
            });
        }
        const {title, content, description, image} = req.body;
        const blog = await blogModel.updateBlog(id, {title, content, description, image});
        return res.status(200).json({
            status: true,
            message: 'Cập nhật blog thành công',
            data: convertBigIntToString(blog)
        });
    } catch(error){
        console.error('Lỗi updateBlog:', error);
        return res.status(500).json({
            message: 'Lỗi server khi cập nhật thông tin blog'
        });
    }
}

// API lấy chi tiết một blog
const getBlogById = async (req, res) => {
    try {
        const { id } = req.params;

        const data = await blogModel.getBlogById(id);

        if (!data) {
            return res.status(404).json({
                message: 'Không tìm thấy Blog'
            });
        }

        return res.status(200).json({
            message: 'Lấy chi tiết Blog thành công',
            data
        });

    } catch (error) {
        console.log('Lỗi getBlogById:', error);

        return res.status(500).json({
            message: 'Lỗi server',
            error: error.message
        });
    }
};

// API lấy danh sách blog
const getUsersBlog = async (req, res) => {
    try {
        const blogs = await blogModel.getUsersBlog();
        return res.status(200).json({
            message: 'Lấy danh sách blog thành công',
            data: blogs.map(blog => ({
                ...blog,
                id: blog.id.toString()
            }))
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Lỗi lấy danh sách blog',
        });
    }
};

// Xóa blog
const deleteBlog = async (req, res) => {
    try {
        const id = Number(req.params.id);
        
        if(!Number.isSafeInteger(id) || id <= 0){
            return res.status(400).json({
                status: false,
                message: 'ID blog không hợp lệ'
            });
        }

        const blog = await blogModel.deleteBlog(id);

        return res.status(200).json({
            status: true,
            message: 'Xóa blog thành công',
            data: {
                ...blog,
                id: blog.id.toString()
            }
        });
    } catch(error){
        console.error("Lỗi xóa blog", error);

        if(error.code === 'P2025'){
            return res.status(404).json({
                status: false,
                message: "Không tìm thấy blog cần xóa"
            });
        }

        return res.status(500).json({
            status: false,
            message: 'Lỗi server khi xóa Blog'
        });
    }
};

// Thêm bình luận
const addComment = async (req, res) => {
    try {
        const id_blog = BigInt(req.params.id);
        const id_user = BigInt(req.user.userId);
        const comment = req.body.comment?.trim();

        if (!comment) {
            return res.status(400).json({
                status: false,
                message: "Vui lòng nhập nội dung bình luận"
            });
        }

        if (comment.length > 191) {
            return res.status(400).json({
                status: false,
                message: "Bình luận không được vượt quá 191 ký tự"
            });
        }

        const blog = await prisma.blog.findUnique({
            where: { id: id_blog }
        });

        if (!blog) {
            return res.status(404).json({
                status: false,
                message: "Bài viết không tồn tại"
            });
        }

        const user = await prisma.user.findUnique({
            where: { id: id_user },
            select: {
                id: true,
                name: true,
                avatar: true
            }
        });

        if (!user) {
            return res.status(404).json({
                status: false,
                message: "Tài khoản không tồn tại"
            });
        }

        const checkComment = await prisma.comment.findFirst({
            where: {
                id_blog: id_blog,
                id_user: id_user
            }
        });

        if (checkComment) {
            return res.status(409).json({
                status: false,
                message: "Bạn đã bình luận bài viết này rồi"
            });
        }

        const newComment = await prisma.comment.create({
            data: {
                id_blog: id_blog,
                id_user: id_user,
                name_user: user.name,
                level: 0,
                comment: comment,
                image_user: user.avatar || ""
            }
        });

        return res.status(201).json({
            status: true,
            message: "Bình luận thành công",
            data: {
                ...newComment,
                id: newComment.id.toString(),
                id_blog: newComment.id_blog.toString(),
                id_user: newComment.id_user.toString()
            }
        });

    } catch (error) {
        console.log("Lỗi addComment:", error);

        return res.status(500).json({
            status: false,
            message: "Lỗi server",
        });
    }
};


// Lấy Blog kèm theo Comment
const getBlogWithComments = async (req, res) => {
    try {
        const rawId = req.params.id;
        if (!/^\d+$/.test(rawId)) {
            return res.status(400).json({
                status: false,
                message: 'ID blog không hợp lệ'
            });
        }

        const id = BigInt(rawId);

        const blog = await prisma.blog.findUnique({
            where: { id },
            include: {
                comments: true
            }
        });

        if (blog) {
            return res.status(200).json({
                status: true,
                message: 'Lấy blog và bình luận thành công',
                data: convertBigIntToString(blog)
            });
        } else {
            return res.status(404).json({
                status: false,
                message: 'Blog không tồn tại'
            });
        }
    } catch (error) {
        console.error("Lỗi getBlogWithComments:", error);
        return res.status(500).json({
            status: false,
            message: 'Lỗi server'
        });
    }
};
module.exports = { 
    addBlog,
    updateBlog,
    getBlogById,
    getUsersBlog,
    deleteBlog,
    addComment,
    getBlogWithComments
};
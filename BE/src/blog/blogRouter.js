const express = require('express');
const router = express.Router();

const blogController = require('../blog/blogController');
const authMiddleware = require('../middleware/authMiddleware');

const multer = require('multer');

const upload = multer({ dest: 'uploads/' });

router.post('/add', upload.single('image'), blogController.addBlog);
router.get('/list', blogController.getUsersBlog);
router.get('/detail/:id', blogController.getBlogWithComments);

router.put('/update/:id', blogController.updateBlog);
router.delete('/delete/:id', blogController.deleteBlog);

router.post('/comment/:id', authMiddleware , blogController.addComment);
router.get('/comments/:id', blogController.getBlogWithComments);

module.exports = router;
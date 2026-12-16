const express = require('express');
const router = express.Router();

const categoryController = require('./categoryController');

// GET danh sách Category
router.get('/list', categoryController.getCategories);
router.post('/add', categoryController.addCategory)

module.exports = router;
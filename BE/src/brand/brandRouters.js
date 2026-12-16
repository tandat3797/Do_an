const express = require('express');
const router = express.Router();

const brandController = require('./brandController');

// GET danh sách Brand
router.get('/list', brandController.getBrands);

router.post('/add', brandController.addBrand)

module.exports = router;
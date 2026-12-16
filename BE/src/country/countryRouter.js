const express = require('express');
const router = express.Router();

const countryRouter = require('./userCountry');

// GET: Lấy danh sách country
router.get('/list', countryRouter.getContries);

// PUT: Cập nhật country
router.put('/edit/:id', countryRouter.updateCountries);

// DELETE: Xóa country
router.delete('/delete/:id', countryRouter.deleteContry);

// ADD: Thêm country
router.post('/add', countryRouter.createCountry);

module.exports = router;
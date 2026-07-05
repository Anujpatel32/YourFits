const express = require('express');
const ProductController = require('../controllers/product.controller');

const router = express.Router();

router.get('/', ProductController.list);
router.get('/search', ProductController.search);
router.get('/:id', ProductController.getById);

module.exports = router;

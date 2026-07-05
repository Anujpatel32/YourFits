const ProductModel = require('../models/product.model');

class ProductController {
  static async list(req, res, next) {
    try {
      const { category, minPrice, maxPrice, size, color, sort, q, page = 1, limit = 12 } = req.query;

      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const offset = (pageNum - 1) * limitNum;

      const products = await ProductModel.list({
        categoryId: category,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        size,
        color,
        sort,
        searchTerm: q,
        limit: limitNum,
        offset
      });

      const total = await ProductModel.count({
        categoryId: category,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        size,
        color,
        searchTerm: q
      });

      res.status(200).json({
        success: true,
        count: products.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        products
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const product = await ProductModel.findById(req.params.id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found.'
        });
      }

      res.status(200).json({
        success: true,
        product
      });
    } catch (error) {
      next(error);
    }
  }

  static async search(req, res, next) {
    try {
      if (!req.query.q) {
        return res.status(400).json({
          success: false,
          message: 'Query parameter q is required.'
        });
      }

      // Delegate directly to the unified list controller to benefit from filters, sorting, and correct pagination
      return ProductController.list(req, res, next);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ProductController;

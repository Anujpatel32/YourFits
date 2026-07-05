const ProductModel = require('../models/product.model');
const OrderModel = require('../models/order.model');
const UserModel = require('../models/user.model');
const CategoryModel = require('../models/category.model');

class AdminController {
  // --- Dashboard Metrics ---
  static async getMetrics(req, res, next) {
    try {
      const orders = await OrderModel.getAllOrders();
      const users = await UserModel.getAllUsers();
      const products = await ProductModel.list({ limit: 1000 });

      // Calculations
      const totalRevenue = orders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, o) => sum + parseFloat(o.total), 0);

      const statusCounts = orders.reduce((acc, o) => {
        acc[o.status] = (acc[o.status] || 0) + 1;
        return acc;
      }, {});

      res.status(200).json({
        success: true,
        metrics: {
          revenue: parseFloat(totalRevenue.toFixed(2)),
          ordersCount: orders.length,
          usersCount: users.length,
          productsCount: products.length,
          statusCounts
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // --- Product CRUD ---
  static async createProduct(req, res, next) {
    try {
      const { name, description, price, categoryId, stock, imageUrl, attributes, variants } = req.body;

      const productId = await ProductModel.create({
        name,
        description,
        price,
        categoryId,
        stock,
        imageUrl,
        attributes
      });

      // Add variants if supplied
      if (variants && Array.isArray(variants)) {
        for (const variant of variants) {
          await ProductModel.addVariant(productId, variant);
        }
      }

      const product = await ProductModel.findById(productId);
      res.status(201).json({
        success: true,
        message: 'Product created successfully!',
        product
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProduct(req, res, next) {
    try {
      const productId = parseInt(req.params.id);
      const { name, description, price, categoryId, stock, imageUrl, attributes, isActive, variants } = req.body;

      const updated = await ProductModel.update(productId, {
        name,
        description,
        price,
        categoryId,
        stock,
        imageUrl,
        attributes,
        isActive
      });

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Product not found or update failed.'
        });
      }

      // Re-configure variants if supplied (simple overwrite)
      if (variants && Array.isArray(variants)) {
        await ProductModel.deleteVariants(productId);
        for (const variant of variants) {
          await ProductModel.addVariant(productId, variant);
        }
      }

      const product = await ProductModel.findById(productId);
      res.status(200).json({
        success: true,
        message: 'Product updated successfully!',
        product
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteProduct(req, res, next) {
    try {
      const success = await ProductModel.softDelete(req.params.id);
      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Product not found or already deleted.'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Product deleted (deactivated) successfully.'
      });
    } catch (error) {
      next(error);
    }
  }

  // --- Order CRUD ---
  static async getAllOrders(req, res, next) {
    try {
      const orders = await OrderModel.getAllOrders();
      res.status(200).json({
        success: true,
        orders
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateOrderStatus(req, res, next) {
    try {
      const { status } = req.body;
      const orderId = parseInt(req.params.id);

      const success = await OrderModel.updateOrderStatus(orderId, status);
      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Order not found.'
        });
      }

      res.status(200).json({
        success: true,
        message: `Order status updated to ${status}.`
      });
    } catch (error) {
      next(error);
    }
  }

  // --- Users CRUD ---
  static async getAllUsers(req, res, next) {
    try {
      const users = await UserModel.getAllUsers();
      res.status(200).json({
        success: true,
        users
      });
    } catch (error) {
      next(error);
    }
  }

  // --- Category CRUD ---
  static async createCategory(req, res, next) {
    try {
      const { name, parentId } = req.body;
      const categoryId = await CategoryModel.create({ name, parentId });
      const category = await CategoryModel.findById(categoryId);

      res.status(201).json({
        success: true,
        message: 'Category created successfully!',
        category
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateCategory(req, res, next) {
    try {
      const { name, parentId } = req.body;
      const categoryId = parseInt(req.params.id);

      const success = await CategoryModel.update(categoryId, { name, parentId });
      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Category not found.'
        });
      }

      const category = await CategoryModel.findById(categoryId);
      res.status(200).json({
        success: true,
        message: 'Category updated successfully!',
        category
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteCategory(req, res, next) {
    try {
      const categoryId = parseInt(req.params.id);
      const success = await CategoryModel.delete(categoryId);
      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Category not found.'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Category deleted successfully.'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdminController;

const CartModel = require('../models/cart.model');

class CartController {
  static async getCart(req, res, next) {
    try {
      const items = await CartModel.getCartItems(req.user.id);
      res.status(200).json({
        success: true,
        items
      });
    } catch (error) {
      next(error);
    }
  }

  static async addItem(req, res, next) {
    try {
      const { productId, quantity, size, color } = req.body;
      const cartItemId = await CartModel.addItem(req.user.id, {
        productId,
        quantity,
        size,
        color
      });

      const updatedItems = await CartModel.getCartItems(req.user.id);
      res.status(200).json({
        success: true,
        message: 'Product added to cart!',
        cartItemId,
        items: updatedItems
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateQuantity(req, res, next) {
    try {
      const { quantity } = req.body;
      const cartItemId = parseInt(req.params.id);

      const success = await CartModel.updateItemQuantity(req.user.id, cartItemId, quantity);
      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Cart item not found or unauthorized.'
        });
      }

      const updatedItems = await CartModel.getCartItems(req.user.id);
      res.status(200).json({
        success: true,
        message: 'Cart quantity updated.',
        items: updatedItems
      });
    } catch (error) {
      next(error);
    }
  }

  static async removeItem(req, res, next) {
    try {
      const cartItemId = parseInt(req.params.id);
      const success = await CartModel.removeItem(req.user.id, cartItemId);
      if (!success) {
        return res.status(404).json({
          success: false,
          message: 'Cart item not found or unauthorized.'
        });
      }

      const updatedItems = await CartModel.getCartItems(req.user.id);
      res.status(200).json({
        success: true,
        message: 'Item removed from cart.',
        items: updatedItems
      });
    } catch (error) {
      next(error);
    }
  }

  static async clear(req, res, next) {
    try {
      await CartModel.clearCart(req.user.id);
      res.status(200).json({
        success: true,
        message: 'Cart cleared successfully.',
        items: []
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = CartController;

const OrderModel = require('../models/order.model');
const CartModel = require('../models/cart.model');
const { processPayment } = require('../utils/mockPayment');

class OrderController {
  static async checkout(req, res, next) {
    try {
      const { shippingAddress, paymentMethod = 'mock_card' } = req.body;

      if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.zip) {
        return res.status(400).json({
          success: false,
          message: 'Complete shipping address is required.'
        });
      }

      // 1. Fetch current cart items
      const cartItems = await CartModel.getCartItems(req.user.id);
      if (cartItems.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot place order. Your shopping cart is empty.'
        });
      }

      // 2. Calculate totals
      let total = 0;
      const orderItems = cartItems.map(item => {
        const itemTotal = parseFloat(item.price) * item.quantity;
        total += itemTotal;
        return {
          product_id: item.product_id,
          quantity: item.quantity,
          price: parseFloat(item.price),
          size: item.size,
          color: item.color
        };
      });

      // 3. Process mock payment gateway
      const paymentResponse = await processPayment({ amount: total, method: paymentMethod });
      if (!paymentResponse.success) {
        return res.status(402).json({
          success: false,
          message: paymentResponse.message
        });
      }

      // 4. Record order & update stock
      const orderId = await OrderModel.createOrder(req.user.id, {
        total,
        shippingAddress,
        paymentId: paymentResponse.paymentId,
        items: orderItems
      });

      // 5. Retrieve created order details
      const order = await OrderModel.getOrderDetail(orderId, req.user.id);

      res.status(201).json({
        success: true,
        message: 'Order created successfully!',
        order
      });
    } catch (error) {
      next(error);
    }
  }

  static async getHistory(req, res, next) {
    try {
      const orders = await OrderModel.getOrdersByUserId(req.user.id);
      res.status(200).json({
        success: true,
        orders
      });
    } catch (error) {
      next(error);
    }
  }

  static async getDetail(req, res, next) {
    try {
      const order = await OrderModel.getOrderDetail(parseInt(req.params.id), req.user.id);
      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found.'
        });
      }

      res.status(200).json({
        success: true,
        order
      });
    } catch (error) {
      next(error);
    }
  }

  static async cancelOrder(req, res, next) {
    try {
      const orderId = parseInt(req.params.id);
      await OrderModel.cancelOrder(orderId, req.user.id);
      res.status(200).json({
        success: true,
        message: 'Order cancelled successfully.'
      });
    } catch (error) {
      if (
        error.message === 'Order not found or access denied.' ||
        error.message === 'Order is already cancelled.' ||
        error.message === 'Cannot cancel an order that has already been shipped or delivered.'
      ) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      next(error);
    }
  }
}

module.exports = OrderController;

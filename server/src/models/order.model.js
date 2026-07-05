const db = require('../config/db');

class OrderModel {
  static async createOrder(userId, { total, shippingAddress, paymentId, items }) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Create order
      const [orderResult] = await connection.execute(
        `INSERT INTO orders (user_id, total, status, shipping_address, payment_id) 
         VALUES (?, ?, 'paid', ?, ?)`,
        [userId, total, JSON.stringify(shippingAddress), paymentId]
      );
      const orderId = orderResult.insertId;

      // 2. Insert items and update product/variant stocks
      for (const item of items) {
        // Fetch and lock main product stock to check availability
        const [productRows] = await connection.execute(
          'SELECT stock, name FROM products WHERE id = ? FOR UPDATE',
          [item.product_id]
        );
        if (productRows.length === 0) {
          throw new Error(`Product not found.`);
        }
        const product = productRows[0];
        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product "${product.name}". Only ${product.stock} available.`);
        }

        // Fetch and lock product variant stock if size/color are specified
        if (item.size && item.color) {
          const [hasVariants] = await connection.execute(
            'SELECT COUNT(*) as count FROM product_variants WHERE product_id = ?',
            [item.product_id]
          );
          if (hasVariants[0].count > 0) {
            const [variantRows] = await connection.execute(
              'SELECT stock FROM product_variants WHERE product_id = ? AND size = ? AND color = ? FOR UPDATE',
              [item.product_id, item.size, item.color]
            );
            if (variantRows.length === 0) {
              throw new Error(`Variant "${item.size} / ${item.color}" not found for product "${product.name}".`);
            }
            const variant = variantRows[0];
            if (variant.stock < item.quantity) {
              throw new Error(`Insufficient stock for product "${product.name}" (Variant: ${item.size} - ${item.color}). Only ${variant.stock} available.`);
            }
          }
        }

        // Insert order item
        await connection.execute(
          `INSERT INTO order_items (order_id, product_id, quantity, price, size, color) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [orderId, item.product_id, item.quantity, item.price, item.size, item.color]
        );

        // Update main product stock
        await connection.execute(
          'UPDATE products SET stock = stock - ? WHERE id = ?',
          [item.quantity, item.product_id]
        );

        // Update product variant stock (if size/color variant exists)
        if (item.size && item.color) {
          const [hasVariants] = await connection.execute(
            'SELECT COUNT(*) as count FROM product_variants WHERE product_id = ?',
            [item.product_id]
          );
          if (hasVariants[0].count > 0) {
            await connection.execute(
              `UPDATE product_variants 
               SET stock = stock - ? 
               WHERE product_id = ? AND size = ? AND color = ?`,
              [item.quantity, item.product_id, item.size, item.color]
            );
          }
        }
      }

      // 3. Clear cart
      const [carts] = await connection.execute('SELECT id FROM carts WHERE user_id = ?', [userId]);
      if (carts.length > 0) {
        await connection.execute('DELETE FROM cart_items WHERE cart_id = ?', [carts[0].id]);
      }

      await connection.commit();
      return orderId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async getOrdersByUserId(userId) {
    const query = `
      SELECT * FROM orders 
      WHERE user_id = ? 
      ORDER BY created_at DESC
    `;
    const [rows] = await db.execute(query, [userId]);
    return rows;
  }

  static async getOrderDetail(orderId, userId = null) {
    let query = 'SELECT o.*, u.name as user_name, u.email as user_email FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?';
    const params = [orderId];

    if (userId) {
      query += ' AND o.user_id = ?';
      params.push(userId);
    }

    const [orders] = await db.execute(query, params);
    if (orders.length === 0) return null;

    const order = orders[0];

    // Get order items
    const [items] = await db.execute(
      `SELECT oi.*, p.name, p.image_url 
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );

    order.items = items;
    return order;
  }

  // Admin Capabilities
  static async getAllOrders() {
    const query = `
      SELECT o.*, u.name as user_name, u.email as user_email 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC
    `;
    const [rows] = await db.execute(query);
    return rows;
  }

  static async cancelOrder(orderId, userId = null) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Fetch order details to verify ownership and check status
      let query = 'SELECT * FROM orders WHERE id = ?';
      const params = [orderId];
      if (userId) {
        query += ' AND user_id = ?';
        params.push(userId);
      }

      const [orders] = await connection.execute(query, params);
      if (orders.length === 0) {
        throw new Error('Order not found or access denied.');
      }

      const order = orders[0];
      if (order.status === 'cancelled') {
        throw new Error('Order is already cancelled.');
      }
      if (order.status === 'shipped' || order.status === 'delivered') {
        throw new Error('Cannot cancel an order that has already been shipped or delivered.');
      }

      // 2. Fetch order items to restore stock
      const [items] = await connection.execute(
        'SELECT * FROM order_items WHERE order_id = ?',
        [orderId]
      );

      for (const item of items) {
        // Restore main product stock
        await connection.execute(
          'UPDATE products SET stock = stock + ? WHERE id = ?',
          [item.quantity, item.product_id]
        );

        // Restore variant stock
        if (item.size && item.color) {
          await connection.execute(
            `UPDATE product_variants 
             SET stock = stock + ? 
             WHERE product_id = ? AND size = ? AND color = ?`,
            [item.quantity, item.product_id, item.size, item.color]
          );
        }
      }

      // 3. Update order status to 'cancelled'
      await connection.execute(
        "UPDATE orders SET status = 'cancelled' WHERE id = ?",
        [orderId]
      );

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async updateOrderStatus(orderId, status) {
    if (status === 'cancelled') {
      try {
        await this.cancelOrder(orderId);
        return true;
      } catch (err) {
        if (err.message === 'Order is already cancelled.') {
          return true;
        }
        throw err;
      }
    }

    const [result] = await db.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, orderId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = OrderModel;

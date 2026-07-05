const db = require('../config/db');

class CartModel {
  static async getOrCreateCart(userId) {
    // 1. Find if cart exists
    const [carts] = await db.execute('SELECT * FROM carts WHERE user_id = ?', [userId]);
    let cartId;

    if (carts.length === 0) {
      // Create new cart
      const [result] = await db.execute('INSERT INTO carts (user_id) VALUES (?)', [userId]);
      cartId = result.insertId;
    } else {
      cartId = carts[0].id;
    }

    return cartId;
  }

  static async getCartItems(userId) {
    const cartId = await this.getOrCreateCart(userId);
    const query = `
      SELECT ci.*, p.name, p.price, p.image_url, p.stock as max_stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.cart_id = ?
    `;
    const [rows] = await db.execute(query, [cartId]);
    return rows;
  }

  static async addItem(userId, { productId, quantity = 1, size, color }) {
    const cartId = await this.getOrCreateCart(userId);

    // Check if item already in cart with same size/color
    const [existing] = await db.execute(
      'SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ? AND size = ? AND color = ?',
      [cartId, productId, size, color]
    );

    if (existing.length > 0) {
      // Update quantity
      const newQty = existing[0].quantity + quantity;
      await db.execute(
        'UPDATE cart_items SET quantity = ? WHERE id = ?',
        [newQty, existing[0].id]
      );
      return existing[0].id;
    } else {
      // Insert new item
      const [result] = await db.execute(
        'INSERT INTO cart_items (cart_id, product_id, quantity, size, color) VALUES (?, ?, ?, ?, ?)',
        [cartId, productId, quantity, size, color]
      );
      return result.insertId;
    }
  }

  static async updateItemQuantity(userId, cartItemId, quantity) {
    const cartId = await this.getOrCreateCart(userId);
    const [result] = await db.execute(
      'UPDATE cart_items SET quantity = ? WHERE id = ? AND cart_id = ?',
      [quantity, cartItemId, cartId]
    );
    return result.affectedRows > 0;
  }

  static async removeItem(userId, cartItemId) {
    const cartId = await this.getOrCreateCart(userId);
    const [result] = await db.execute(
      'DELETE FROM cart_items WHERE id = ? AND cart_id = ?',
      [cartItemId, cartId]
    );
    return result.affectedRows > 0;
  }

  static async clearCart(userId) {
    const cartId = await this.getOrCreateCart(userId);
    const [result] = await db.execute('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
    return result.affectedRows > 0;
  }
}

module.exports = CartModel;

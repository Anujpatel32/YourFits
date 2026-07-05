const db = require('../config/db');

class LivestreamModel {
  static async getAll() {
    const [rows] = await db.execute('SELECT * FROM livestreams ORDER BY created_at DESC');
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.execute('SELECT * FROM livestreams WHERE id = ?', [id]);
    return rows[0];
  }

  static async getProducts(livestreamId) {
    // Join with products table to get full details of products in this stream
    const [rows] = await db.execute(
      `SELECT p.*, lp.is_pinned 
       FROM products p
       INNER JOIN livestream_products lp ON p.id = lp.product_id
       WHERE lp.livestream_id = ?`,
      [livestreamId]
    );
    return rows;
  }

  static async getPinnedProduct(livestreamId) {
    const [rows] = await db.execute(
      `SELECT p.* 
       FROM products p
       INNER JOIN livestream_products lp ON p.id = lp.product_id
       WHERE lp.livestream_id = ? AND lp.is_pinned = TRUE`,
      [livestreamId]
    );
    return rows[0] || null;
  }

  static async pinProduct(livestreamId, productId) {
    // First, unpin all products for this stream
    await db.execute(
      'UPDATE livestream_products SET is_pinned = FALSE WHERE livestream_id = ?',
      [livestreamId]
    );
    // Then pin the specified product
    const [result] = await db.execute(
      'UPDATE livestream_products SET is_pinned = TRUE WHERE livestream_id = ? AND product_id = ?',
      [livestreamId, productId]
    );
    return result.affectedRows > 0;
  }

  static async unpinAll(livestreamId) {
    const [result] = await db.execute(
      'UPDATE livestream_products SET is_pinned = FALSE WHERE livestream_id = ?',
      [livestreamId]
    );
    return result.affectedRows > 0;
  }

  static async addMessage(livestreamId, userId, userName, message) {
    const [result] = await db.execute(
      'INSERT INTO livestream_messages (livestream_id, user_id, user_name, message) VALUES (?, ?, ?, ?)',
      [livestreamId, userId, userName, message]
    );
    return result.insertId;
  }

  static async getMessages(livestreamId, limit = 50) {
    const [rows] = await db.execute(
      `SELECT * FROM livestream_messages 
       WHERE livestream_id = ? 
       ORDER BY created_at ASC LIMIT ?`,
      [livestreamId, limit]
    );
    return rows;
  }

  static async create({ title, description, hostName, videoUrl, scheduledAt = null }) {
    const [result] = await db.execute(
      `INSERT INTO livestreams (title, description, host_name, video_url, scheduled_at, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description, hostName, videoUrl, scheduledAt, scheduledAt ? 'scheduled' : 'live']
    );
    return result.insertId;
  }

  static async associateProduct(livestreamId, productId) {
    const [result] = await db.execute(
      'INSERT IGNORE INTO livestream_products (livestream_id, product_id, is_pinned) VALUES (?, ?, FALSE)',
      [livestreamId, productId]
    );
    return result.affectedRows > 0;
  }

  static async updateStatus(id, status) {
    let sql = 'UPDATE livestreams SET status = ?';
    const params = [status];

    if (status === 'live') {
      sql += ', started_at = NOW()';
    } else if (status === 'ended') {
      sql += ', ended_at = NOW()';
    }

    sql += ' WHERE id = ?';
    params.push(id);

    const [result] = await db.execute(sql, params);
    return result.affectedRows > 0;
  }
}

module.exports = LivestreamModel;

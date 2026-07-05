const db = require('../config/db');

class CategoryModel {
  static async getAll() {
    const [rows] = await db.execute('SELECT * FROM categories ORDER BY name ASC');
    return rows;
  }

  static async findById(id) {
    const [rows] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0];
  }

  // Admin CRUD
  static async create({ name, parentId = null }) {
    const [result] = await db.execute(
      'INSERT INTO categories (name, parent_id) VALUES (?, ?)',
      [name, parentId]
    );
    return result.insertId;
  }

  static async update(id, { name, parentId = null }) {
    const [result] = await db.execute(
      'UPDATE categories SET name = ?, parent_id = ? WHERE id = ?',
      [name, parentId, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.execute('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = CategoryModel;

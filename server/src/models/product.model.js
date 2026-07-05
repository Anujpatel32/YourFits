const db = require('../config/db');

class ProductModel {
  static async list({ categoryId, minPrice, maxPrice, size, color, sort, searchTerm, limit = 12, offset = 0 }) {
    let query = `
      SELECT DISTINCT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_variants pv ON p.id = pv.product_id
      WHERE p.is_active = TRUE
    `;
    const params = [];

    if (searchTerm) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      const searchVal = `%${searchTerm}%`;
      params.push(searchVal, searchVal);
    }

    if (categoryId) {
      // Find subcategories as well
      query += ' AND (p.category_id = ? OR p.category_id IN (SELECT id FROM categories WHERE parent_id = ?))';
      params.push(categoryId, categoryId);
    }

    if (minPrice !== undefined) {
      query += ' AND p.price >= ?';
      params.push(minPrice);
    }

    if (maxPrice !== undefined) {
      query += ' AND p.price <= ?';
      params.push(maxPrice);
    }

    if (size) {
      query += ' AND pv.size = ?';
      params.push(size);
    }

    if (color) {
      query += ' AND pv.color = ?';
      params.push(color);
    }

    // Sort order
    if (sort === 'price_asc') {
      query += ' ORDER BY p.price ASC';
    } else if (sort === 'price_desc') {
      query += ' ORDER BY p.price DESC';
    } else if (sort === 'newest') {
      query += ' ORDER BY p.created_at DESC';
    } else {
      query += ' ORDER BY p.id DESC'; // default
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await db.query(query, params);
    return rows;
  }

  static async count({ categoryId, minPrice, maxPrice, size, color, searchTerm }) {
    let query = `
      SELECT COUNT(DISTINCT p.id) as total
      FROM products p
      LEFT JOIN product_variants pv ON p.id = pv.product_id
      WHERE p.is_active = TRUE
    `;
    const params = [];

    if (searchTerm) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      const searchVal = `%${searchTerm}%`;
      params.push(searchVal, searchVal);
    }

    if (categoryId) {
      query += ' AND (p.category_id = ? OR p.category_id IN (SELECT id FROM categories WHERE parent_id = ?))';
      params.push(categoryId, categoryId);
    }

    if (minPrice !== undefined) {
      query += ' AND p.price >= ?';
      params.push(minPrice);
    }

    if (maxPrice !== undefined) {
      query += ' AND p.price <= ?';
      params.push(maxPrice);
    }

    if (size) {
      query += ' AND pv.size = ?';
      params.push(size);
    }

    if (color) {
      query += ' AND pv.color = ?';
      params.push(color);
    }

    const [rows] = await db.query(query, params);
    return rows[0].total;
  }


  static async findById(id) {
    const [products] = await db.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ? AND p.is_active = TRUE`,
      [id]
    );
    if (products.length === 0) return null;

    const product = products[0];

    // Fetch variants
    const [variants] = await db.execute(
      'SELECT * FROM product_variants WHERE product_id = ?',
      [id]
    );

    product.variants = variants;
    return product;
  }

  static async search(term, limit = 12, offset = 0) {
    const query = `
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = TRUE AND (p.name LIKE ? OR p.description LIKE ?)
      ORDER BY p.id DESC
      LIMIT ? OFFSET ?
    `;
    const searchVal = `%${term}%`;
    const [rows] = await db.execute(query, [searchVal, searchVal, parseInt(limit), parseInt(offset)]);
    return rows;
  }

  // Admin CRUD capabilities
  static async create({ name, description, price, categoryId, stock, imageUrl, attributes }) {
    const [result] = await db.execute(
      `INSERT INTO products (name, description, price, category_id, stock, image_url, attributes) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, description, price, categoryId, stock, imageUrl, JSON.stringify(attributes)]
    );
    return result.insertId;
  }

  static async update(id, { name, description, price, categoryId, stock, imageUrl, attributes, isActive }) {
    const [result] = await db.execute(
      `UPDATE products 
       SET name = ?, description = ?, price = ?, category_id = ?, stock = ?, image_url = ?, attributes = ?, is_active = ?
       WHERE id = ?`,
      [name, description, price, categoryId, stock, imageUrl, JSON.stringify(attributes), isActive, id]
    );
    return result.affectedRows > 0;
  }

  static async softDelete(id) {
    const [result] = await db.execute(
      'UPDATE products SET is_active = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  // Variant operations
  static async addVariant(productId, { size, color, stock, priceModifier = 0.00 }) {
    const [result] = await db.execute(
      'INSERT INTO product_variants (product_id, size, color, stock, price_modifier) VALUES (?, ?, ?, ?, ?)',
      [productId, size, color, stock, priceModifier]
    );
    return result.insertId;
  }

  static async deleteVariants(productId) {
    await db.execute('DELETE FROM product_variants WHERE product_id = ?', [productId]);
  }
}

module.exports = ProductModel;

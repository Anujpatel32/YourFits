const db = require('../config/db');

class UserModel {
  static async findByEmail(email) {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.execute('SELECT id, email, name, role, preferences, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  static async create({ email, passwordHash, name, role = 'customer' }) {
    const [result] = await db.execute(
      'INSERT INTO users (email, password_hash, name, role, preferences) VALUES (?, ?, ?, ?, ?)',
      [email, passwordHash, name, role, JSON.stringify({})]
    );
    return result.insertId;
  }

  static async updateProfile(id, { name, preferences }) {
    const [result] = await db.execute(
      'UPDATE users SET name = ?, preferences = ? WHERE id = ?',
      [name, JSON.stringify(preferences), id]
    );
    return result.affectedRows > 0;
  }

  static async updatePassword(id, passwordHash) {
    const [result] = await db.execute(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [passwordHash, id]
    );
    return result.affectedRows > 0;
  }

  // Refresh Token operations
  static async saveRefreshToken(userId, token, expiresAt) {
    await db.execute(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
      [userId, token, expiresAt]
    );
  }

  static async findRefreshToken(token) {
    const [rows] = await db.execute(
      'SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > NOW()',
      [token]
    );
    return rows[0];
  }

  static async deleteRefreshToken(token) {
    await db.execute('DELETE FROM refresh_tokens WHERE token = ?', [token]);
  }

  static async deleteUserRefreshTokens(userId) {
    await db.execute('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
  }

  // Admin capabilities
  static async getAllUsers() {
    const [rows] = await db.execute('SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC');
    return rows;
  }
}

module.exports = UserModel;

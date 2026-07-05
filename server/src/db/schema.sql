-- schema.sql
-- Create database if not exists and use it
CREATE DATABASE IF NOT EXISTS yourfits;
USE yourfits;

SET FOREIGN_KEY_CHECKS = 0;

-- Drop tables in clean order if they exist
DROP TABLE IF EXISTS refresh_tokens;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS carts;
DROP TABLE IF EXISTS product_variants;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS livestream_messages;
DROP TABLE IF EXISTS livestream_products;
DROP TABLE IF EXISTS livestreams;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name          VARCHAR(100) NOT NULL,
    role          ENUM('customer', 'admin') DEFAULT 'customer',
    preferences   JSON DEFAULT NULL,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE categories (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    parent_id     INT DEFAULT NULL,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Products table
CREATE TABLE products (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    description   TEXT,
    price         DECIMAL(10, 2) NOT NULL,
    category_id   INT,
    stock         INT DEFAULT 0,
    image_url     VARCHAR(500),
    attributes    JSON DEFAULT NULL,
    is_active     BOOLEAN DEFAULT TRUE,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_category (category_id),
    INDEX idx_price (price),
    FULLTEXT INDEX idx_search (name, description)
) ENGINE=InnoDB;

-- Product variants (size, color, modifiers)
CREATE TABLE product_variants (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    product_id      INT NOT NULL,
    size            VARCHAR(10),
    color           VARCHAR(50),
    stock           INT DEFAULT 0,
    price_modifier  DECIMAL(10, 2) DEFAULT 0.00,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_variant_product (product_id)
);

-- Carts table
CREATE TABLE carts (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT UNIQUE NOT NULL,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Cart items table
CREATE TABLE cart_items (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    cart_id     INT NOT NULL,
    product_id  INT NOT NULL,
    quantity    INT DEFAULT 1,
    size        VARCHAR(10),
    color       VARCHAR(50),
    FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_cart_items_cart (cart_id)
);

-- Orders table
CREATE TABLE orders (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    user_id          INT NOT NULL,
    total            DECIMAL(10, 2) NOT NULL,
    status           ENUM('pending','paid','shipped','delivered','cancelled') DEFAULT 'pending',
    shipping_address JSON NOT NULL,
    payment_id       VARCHAR(100),
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_orders (user_id),
    INDEX idx_status (status)
);

-- Order items table
CREATE TABLE order_items (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    order_id    INT NOT NULL,
    product_id  INT NOT NULL,
    quantity    INT NOT NULL,
    price       DECIMAL(10, 2) NOT NULL,
    size        VARCHAR(10),
    color       VARCHAR(50),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
    INDEX idx_order_items_order (order_id)
);

-- Refresh tokens for authentication
CREATE TABLE refresh_tokens (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    token       VARCHAR(500) NOT NULL,
    expires_at  DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_refresh_token_user (user_id)
);

-- Livestreams table
CREATE TABLE livestreams (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    title         VARCHAR(255) NOT NULL,
    description   TEXT,
    host_name     VARCHAR(100) NOT NULL,
    status        ENUM('scheduled', 'live', 'ended') DEFAULT 'scheduled',
    video_url     VARCHAR(500),
    scheduled_at  DATETIME NULL,
    started_at    DATETIME NULL,
    ended_at      DATETIME NULL,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Livestream products junction table
CREATE TABLE livestream_products (
    livestream_id INT NOT NULL,
    product_id    INT NOT NULL,
    is_pinned     BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (livestream_id, product_id),
    FOREIGN KEY (livestream_id) REFERENCES livestreams(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Livestream messages table
CREATE TABLE livestream_messages (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    livestream_id INT NOT NULL,
    user_id       INT NOT NULL,
    user_name     VARCHAR(100) NOT NULL,
    message       TEXT NOT NULL,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (livestream_id) REFERENCES livestreams(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

SET FOREIGN_KEY_CHECKS = 1;


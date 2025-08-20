-- Pahana Education Database Schema
CREATE DATABASE IF NOT EXISTS pahana_education;
USE pahana_education;

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Items table
CREATE TABLE IF NOT EXISTS items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table for authentication (must be created before bills table)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Hashed password
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
    is_active BOOLEAN DEFAULT true,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL
);

-- Bills table
CREATE TABLE IF NOT EXISTS bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    items TEXT NOT NULL, -- JSON string of bill items
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by INT, -- User who created the bill
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- User sessions table for session management
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL DEFAULT '2025-01-01 00:00:00',
    is_active BOOLEAN DEFAULT true,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert sample data
INSERT INTO customers (name, email, phone, address) VALUES
('John Smith', 'john.smith@email.com', '+1-555-0101', '123 Main St, Anytown, ST 12345'),
('Jane Doe', 'jane.doe@email.com', '+1-555-0102', '456 Oak Ave, Somewhere, ST 67890'),
('Bob Johnson', 'bob.johnson@email.com', '+1-555-0103', '789 Pine Rd, Elsewhere, ST 11111');

INSERT INTO items (name, description, price, quantity) VALUES
('Grade 10 Sinhala Textbook', 'Government approved Sinhala textbook for Grade 10', 1200.00, 75),
('Sri Lankan History (O/L)', 'Comprehensive guide for Ordinary Level History syllabus', 1800.00, 60),
('G.C.E. A/L Combined Maths Past Papers', 'Past paper book (2015–2023) for A/L Combined Mathematics', 2500.00, 50),
('English Literature – Poems of Sri Lanka', 'Collection of Sri Lankan poetry and literature texts', 2100.00, 40),
('G.C.E A/L Physics Model Papers', 'Model paper book for A/L Physics', 2300.00, 45);

-- Insert default admin and staff users (password: admin123 and staff123)
INSERT INTO users (username, password, full_name, email, role) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMye7VFnjZdESXn4JYs6EYp6g7jgWAng6xe', 'System Administrator', 'admin@pahanaedu.com', 'admin'),
('staff1', '$2a$10$5O5kIKZjAojxaKN5tE.9VeL8XuQBHCJrLJ4QqJ5Kl.xkJO6c6k1Ym', 'John Staff', 'john.staff@pahanaedu.com', 'staff'),
('staff2', '$2a$10$5O5kIKZjAojxaKN5tE.9VeL8XuQBHCJrLJ4QqJ5Kl.xkJO6c6k1Ym', 'Jane Staff', 'jane.staff@pahanaedu.com', 'staff');

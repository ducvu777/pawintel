-- Chạy toàn bộ script này trong MySQL Workbench để khởi tạo database

-- 1. Tạo database
CREATE DATABASE IF NOT EXISTS pawintel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pawintel_db;

-- 2. Tạo bảng mẫu cho các giống chó (Breeds)
CREATE TABLE IF NOT EXISTS breeds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    origin VARCHAR(100),
    behavior TEXT,
    life_expectancy VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Thêm một số dữ liệu mẫu (để bạn có thể thấy nó hoạt động)
INSERT INTO breeds (name, origin, behavior, life_expectancy)
VALUES 
    ('Golden Retriever', 'Scotland', 'Intelligent, friendly, and devoted', '10-12 years'),
    ('Siberian Husky', 'Siberia', 'Outgoing, mischievous, loyal', '12-14 years'),
    ('Pug', 'China', 'Charming, mischievous, loving', '13-15 years')
ON DUPLICATE KEY UPDATE name=name; -- Tránh lỗi nếu chạy lại script

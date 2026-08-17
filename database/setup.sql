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

-- 3. Thêm dữ liệu mẫu 20 giống chó
INSERT INTO breeds (name, origin, behavior, life_expectancy)
VALUES 
    ('Golden Retriever', 'Scotland', 'Intelligent, friendly, and devoted', '10-12 years'),
    ('Husky', 'Siberia', 'Outgoing, mischievous, loyal', '12-14 years'),
    ('Pug', 'China', 'Charming, mischievous, loving', '13-15 years'),
    ('Beagle', 'England', 'Merry, friendly, curious', '10-15 years'),
    ('French Bulldog', 'France', 'Adaptable, playful, smart', '10-12 years'),
    ('Boxer', 'Germany', 'Fun-loving, active, loyal', '10-12 years'),
    ('Shiba', 'Japan', 'Alert, active, attentive', '13-16 years'),
    ('Akita', 'Japan', 'Courageous, dignified, profoundly loyal', '10-13 years'),
    ('Pomeranian', 'Germany', 'Inquisitive, bold, lively', '12-16 years'),
    ('Chihuahua', 'Mexico', 'Charming, graceful, sassy', '14-16 years'),
    ('Doberman', 'Germany', 'Loyal, fearless, alert', '10-12 years'),
    ('Rottweiler', 'Germany', 'Loyal, loving, confident', '9-10 years'),
    ('Samoyed', 'Russia', 'Adaptable, friendly, gentle', '12-14 years'),
    ('Cardigan Corgi', 'Wales', 'Affectionate, loyal, smart', '12-15 years'),
    ('Miniature Poodle', 'Germany', 'Active, proud, very smart', '10-18 years'),
    ('Standard Poodle', 'Germany', 'Active, proud, very smart', '10-18 years'),
    ('English Setter', 'England', 'Friendly, merry, mellow', '12-15 years'),
    ('Irish Setter', 'Ireland', 'Active, aristocratic, sweet-tempered', '12-15 years'),
    ('Blood Hound', 'Belgium', 'Independent, inquisitive, affectionate', '10-12 years'),
    ('Afghan Hound', 'Afghanistan', 'Independent, sweet, silly', '12-15 years')
ON DUPLICATE KEY UPDATE name=name; -- Tránh lỗi nếu chạy lại script

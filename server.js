const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Server is now a pure API backend for the React application

// --- API Routes ---
let pool = null;

async function initializeDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD
        });
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        await connection.end();
        console.log(`Database ${process.env.DB_NAME} checked/created successfully.`);
        
        pool = mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        const poolConnection = await pool.getConnection();
        console.log('Successfully connected to the MySQL database.');
        
        await poolConnection.query(`
            CREATE TABLE IF NOT EXISTS breeds (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                origin VARCHAR(100),
                behavior TEXT,
                life_expectancy VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        const [rows] = await poolConnection.query('SELECT COUNT(*) as count FROM breeds');
        if (rows[0].count < 20) {
            // Clear existing to avoid mixed data
            await poolConnection.query('TRUNCATE TABLE breeds');
            await poolConnection.query(`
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
            `);
            console.log('Inserted 20 distinct breeds into the database.');
        }
        poolConnection.release();
        return true;
    } catch (err) {
        console.error('Error during database initialization:', err.message);
        return false;
    }
}

app.get('/api/test', (req, res) => {
    res.json({ message: 'Welcome to PawIntel API' });
});

app.get('/api/breeds', async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const [rows] = await pool.query('SELECT * FROM breeds');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching breeds:', error);
        res.status(500).json({ error: 'Failed to fetch breeds' });
    }
});

initializeDatabase().then(() => {
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
});

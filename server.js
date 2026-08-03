require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure EJS template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Page Routes ---
app.get('/', (req, res) => {
    res.render('index');
});

app.get('/scanner', (req, res) => {
    res.render('scanner');
});

app.get('/encyclopedia', (req, res) => {
    res.render('encyclopedia');
});

app.get('/vet', (req, res) => {
    // We haven't created vet.ejs yet, but we can fallback or create it later. For now, render index or a placeholder.
    res.send('<h2>Vet Locator - Coming Soon</h2><a href="/">Back to Home</a>');
});

// Serve static files (CSS, JS, Images) from the current directory
// Placed after routes so routes take priority over static files like index.html
app.use(express.static(path.join(__dirname)));

// --- API Routes ---
// Database connection pool setup
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test the database connection
pool.getConnection()
    .then(connection => {
        console.log('Successfully connected to the MySQL database.');
        connection.release();
    })
    .catch(err => {
        console.error('Error connecting to the MySQL database:', err.message);
    });

// API endpoint test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'Welcome to PawIntel API' });
});

// API endpoint to get all breeds
app.get('/api/breeds', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM breeds');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching breeds:', error);
        res.status(500).json({ error: 'Failed to fetch breeds' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});

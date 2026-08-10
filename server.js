const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Setup Multer for in-memory file uploads (for the scanner)
const upload = multer({ storage: multer.memoryStorage() });

// Server is now a pure API backend for the React application

// --- API Routes ---
let pool = null;

async function initializeDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            multipleStatements: true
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
            queueLimit: 0,
            multipleStatements: true
        });

        const poolConnection = await pool.getConnection();
        console.log('Successfully connected to the MySQL database.');

        const fs = require('fs');
        const path = require('path');
        const schemaPath = path.join(__dirname, 'database', 'schema.sql');

        if (fs.existsSync(schemaPath)) {
            const schemaSql = fs.readFileSync(schemaPath, 'utf8');
            // Execute the schema file to create all tables
            await poolConnection.query(schemaSql);
            console.log('Database schema synchronized successfully.');
        }

        // Seed basic breeds if empty
        const [rows] = await poolConnection.query('SELECT COUNT(*) as count FROM breeds');
        if (rows[0].count === 0) {
            await poolConnection.query(`
                INSERT INTO breeds (name, country_of_origin, behavior_traits, life_expectancy)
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
                    ('Miniature Poodle', 'Germany', 'Active, proud, very smart', '10-18 years')
            `);
            console.log('Inserted basic demo breeds into the database.');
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

// --- AI Endpoints (Groq API - Free and Extremely Fast) ---
const GROQ_API_KEY = process.env.GROQ_API_KEY;

app.post('/api/chat', async (req, res) => {
    try {
        const { message, language } = req.body;
        if (!message) return res.status(400).json({ error: 'Message is required' });
        if (!GROQ_API_KEY) return res.status(500).json({ error: 'Missing GROQ_API_KEY in .env' });

        const langText = language === 'vi' ? 'in Vietnamese' : 'in English';

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    { role: "system", content: `You are PawBot, a helpful AI assistant for a dog-lover website. Answer directly and get straight to the point without unnecessary conversational filler. Use ${langText}.` },
                    { role: "user", content: message }
                ]
            })
        });

        const data = await response.json();
        const reply = data.choices[0]?.message?.content || "Woof! I'm happy to help.";

        res.json({ reply });
    } catch (error) {
        console.error('Error in /api/chat:', error);
        res.status(500).json({ error: 'Failed to get AI response' });
    }
});

app.post('/api/scan', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

        const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
        if (!GEMINI_API_KEY) return res.status(500).json({ error: 'Missing GEMINI_API_KEY in .env' });

        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const imageParts = [
            {
                inlineData: {
                    data: req.file.buffer.toString("base64"),
                    mimeType: req.file.mimetype
                }
            }
        ];

        const prompt = `Identify the dog breed in this image. Respond ONLY with a valid JSON object (no markdown, no backticks) containing exactly these 6 keys: 
        "breedName" (string), 
        "countryOfOrigin" (string), 
        "behavior" (string), 
        "lifeExpectancy" (string), 
        "temperament" (string), 
        "careRequirements" (string). 
        If the image is not a dog, return "Not a dog" for all fields.`;
        
        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        const textResponse = response.text().trim();
        
        // Strip markdown backticks if Gemini still sends them
        const jsonStr = textResponse.replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
        
        let breedData = {};
        try {
            breedData = JSON.parse(jsonStr);
        } catch (e) {
            console.error("JSON parse error:", jsonStr);
            breedData = { breedName: "Unknown Breed (AI Error)" };
        }

        res.json(breedData);
    } catch (error) {
        console.error('Error in /api/scan:', error);
        res.status(500).json({ error: 'Failed to scan image' });
    }
});

initializeDatabase().then(() => {
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
});

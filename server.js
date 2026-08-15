const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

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

// --- Auth Routes ---
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-pawintel-123';

app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ error: 'All fields are required' });

        const [existing] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ error: 'Email already exists' });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await pool.query('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, passwordHash]);
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'All fields are required' });

        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(401).json({ error: 'Invalid email or password' });

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(401).json({ error: 'Invalid email or password' });

        const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

app.get('/api/breeds', async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const [rows] = await pool.query('SELECT * FROM breeds LIMIT 100');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching breeds:', error);
        res.status(500).json({ error: 'Failed to fetch breeds' });
    }
});

// --- AI Endpoints (Groq API - Free and Extremely Fast) ---
const GROQ_API_KEY = process.env.GROQ_API_KEY;

app.post('/api/chat', upload.single('image'), async (req, res) => {
    try {
        const { message, language } = req.body;
        const file = req.file;

        if (!message && !file) return res.status(400).json({ error: 'Message or image is required' });

        const langText = language === 'vi' ? 'in Vietnamese (Tiếng Việt)' : 'in English';

        if (file) {
            // Multimodal Request -> Use Gemini
            const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
            if (!GEMINI_API_KEY) return res.status(500).json({ error: 'Missing GEMINI_API_KEY in .env' });

            const base64Image = file.buffer.toString('base64');
            const mimeType = file.mimetype;

            const requestBody = {
                system_instruction: {
                    parts: [{ text: `You are PawBot, a helpful AI assistant for a dog-lover website. The user has uploaded an image. You MUST focus strictly on analyzing and answering questions about the provided image. Do not provide information that is unrelated to the image. Answer directly and get straight to the point. You MUST use ${langText} for your answer.` }]
                },
                contents: [{
                    parts: [
                        { text: message || (language === 'vi' ? "Phân tích ảnh này." : "Analyze this image.") },
                        {
                            inline_data: {
                                mime_type: mimeType,
                                data: base64Image
                            }
                        }
                    ]
                }]
            };

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${GEMINI_API_KEY}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(`Gemini API error: ${JSON.stringify(data)}`);
            }

            const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Woof! I'm happy to help.";
            return res.json({ reply });

        } else {
            // Text-only Request -> Use Groq
            if (!GROQ_API_KEY) return res.status(500).json({ error: 'Missing GROQ_API_KEY in .env' });

            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${GROQ_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { role: "system", content: `You are PawBot, a helpful AI assistant for a dog-lover website. Answer directly and get straight to the point without unnecessary conversational filler. You MUST use ${langText} for your answer. If answering in Vietnamese, DO NOT use any Chinese characters (Hanzi), use ONLY the standard Vietnamese alphabet.` },
                        { role: "user", content: message }
                    ]
                })
            });

            const data = await response.json();
            const reply = data.choices[0]?.message?.content || "Woof! I'm happy to help.";
            return res.json({ reply });
        }
    } catch (error) {
        console.error('Error in /api/chat:', error);
        res.status(500).json({ error: 'Failed to get AI response' });
    }
});

app.post('/api/scan', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

        const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
        if (!GEMINI_API_KEY) return res.status(500).json({ error: 'Missing GEMINI_API_KEY in .env. Please add it to use the fast scanner.' });

        const language = req.body.language;
        const langName = language === 'vi' ? 'VIETNAMESE (Tiếng Việt)' : 'ENGLISH';

        const prompt = `Identify the dog breed in this image. You must return the top 3 visually similar dog breeds and their similarity percentages.
        If the image is not a dog, return "Not a dog" for the first match breedName with 100 percentage, and "N/A" for the other fields.
        CRITICAL: All detailed information fields (countryOfOrigin, behavior, lifeExpectancy, temperament, careRequirements) MUST be completely translated to ${langName}.`;

        const base64Image = req.file.buffer.toString("base64");
        
        // Google Gemini API Request Payload
        const requestBody = {
            systemInstruction: {
                parts: [{ text: language === 'vi' ? 'You are a dog expert. You MUST translate and write ALL of your responses in Vietnamese (Tiếng Việt). Do NOT use English.' : 'You are a dog expert. Respond in English.' }]
            },
            contents: [{
                parts: [
                    { text: prompt },
                    {
                        inline_data: {
                            mime_type: req.file.mimetype,
                            data: base64Image
                        }
                    }
                ]
            }],
            generationConfig: {
                temperature: 0.2,
                response_mime_type: "application/json",
                response_schema: {
                    type: "OBJECT",
                    properties: {
                        matches: {
                            type: "ARRAY",
                            items: {
                                type: "OBJECT",
                                properties: {
                                    breedName: { type: "STRING", description: "Name of the breed (e.g. Samoyed)" },
                                    percentage: { type: "NUMBER", description: "Visual similarity percentage" }
                                }
                            }
                        },
                        countryOfOrigin: { type: "STRING", description: `Country of origin (MUST be written in ${langName})` },
                        behavior: { type: "STRING", description: `Behavior description (MUST be written in ${langName})` },
                        lifeExpectancy: { type: "STRING", description: `Life expectancy (MUST be written in ${langName})` },
                        temperament: { type: "STRING", description: `Temperament description (MUST be written in ${langName})` },
                        careRequirements: { type: "STRING", description: `Care requirements (MUST be written in ${langName})` }
                    }
                }
            }
        };

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s timeout for Gemini

        let response;
        try {
            response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${GEMINI_API_KEY}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody),
                signal: controller.signal
            });
            clearTimeout(timeoutId);
        } catch (fetchError) {
            clearTimeout(timeoutId);
            throw new Error("Google Gemini API request timed out or failed.");
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(`Gemini API error: ${JSON.stringify(data)}`);
        }

        const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
        console.log("=========================================");
        console.log("🔥 AI RAW RESPONSE:", textResponse);
        console.log("=========================================");
        
        // Gemini already returns JSON because of response_mime_type, but we clean it just in case
        let jsonStr = textResponse.trim();
        const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonStr = jsonMatch[0];
        }
        
        // Remove trailing commas which are a common AI JSON mistake
        jsonStr = jsonStr.replace(/,\s*([\]}])/g, '$1');

        let breedData = {};
        try {
            breedData = JSON.parse(jsonStr);
        } catch (e) {
            console.error("JSON parse error. Extracted string was:", jsonStr);
            breedData = { 
                matches: [
                    { breedName: "Unknown Breed (AI Error)", percentage: 100 }
                ],
                countryOfOrigin: "N/A",
                behavior: "N/A",
                lifeExpectancy: "N/A",
                temperament: "N/A",
                careRequirements: "N/A"
            };
        }

        res.json(breedData);
    } catch (error) {
        console.error('--- OPENROUTER API ERROR ---');
        console.error(error.stack || error.message || error);
        console.error('----------------------------');
        res.status(500).json({ error: 'Failed to scan image', details: error.message });
    }
});

initializeDatabase().then(() => {
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
});

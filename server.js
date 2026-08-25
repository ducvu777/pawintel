const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { verifyToken, optionalVerifyToken } = require('./middleware/authMiddleware');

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

app.get('/api/auth/me', verifyToken, (req, res) => {
    res.json({ user: req.user });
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

// --- Smart Search Route ---
app.post('/api/breeds/search', async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) return res.status(400).json({ error: 'Query is required' });
        
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        
        // Fetch all breeds to provide context to the AI
        const [breeds] = await pool.query('SELECT name FROM breeds');
        
        const GROQ_API_KEY = process.env.GROQ_API_KEY;
        if (!GROQ_API_KEY) {
            // Fallback to simple LIKE search if no API key
            const [rows] = await pool.query('SELECT * FROM breeds WHERE name LIKE ? OR behavior_traits LIKE ?', [`%${query}%`, `%${query}%`]);
            return res.json(rows);
        }
        
        const breedNames = breeds.map(b => b.name).join(', ');
        
        const systemPrompt = `You are an AI dog expert matching search queries to a database. 
Available breeds: ${breedNames}.
User Query: "${query}"
Task: Return ONLY a valid JSON array of strings containing the exact breed names from the available list that best match the user's query.
Do NOT include any markdown (no \`\`\`json), no explanation, and no <think> tags. Just the raw JSON array. Example: ["Golden Retriever", "Beagle"]`;

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "qwen/qwen3.6-27b",
                messages: [
                    { role: "user", content: systemPrompt }
                ],
                temperature: 0.1
            })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || 'Groq API Error');
        
        let aiText = data.choices?.[0]?.message?.content || '[]';
        aiText = aiText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        aiText = aiText.replace(/```json/gi, '').replace(/```/g, '').trim();
        
        let matchedNames = [];
        try {
            // Extract array if there's surrounding text
            const match = aiText.match(/\[[\s\S]*\]/);
            const jsonStr = match ? match[0] : aiText;
            matchedNames = JSON.parse(jsonStr);
        } catch(e) {
            console.error("AI didn't return valid JSON. Text was:", aiText);
            // Fallback: Safe DB search using only 'name'
            const [rows] = await pool.query('SELECT * FROM breeds WHERE name LIKE ?', [`%${query}%`]);
            return res.json(rows);
        }
        
        if (!Array.isArray(matchedNames) || matchedNames.length === 0) {
            return res.json([]);
        }
        
        // Fetch full details for the matched breeds
        const placeholders = matchedNames.map(() => '?').join(',');
        const [matchedBreeds] = await pool.query(`SELECT * FROM breeds WHERE name IN (${placeholders})`, matchedNames);
        
        res.json(matchedBreeds);
    } catch (error) {
        console.error('Smart Search Error:', error);
        res.status(500).json({ error: 'Smart search failed' });
    }
});

// --- User Dogs / My Dogs Protected Routes ---

app.get('/api/dogs', verifyToken, async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const [rows] = await pool.query(
            `SELECT ud.*, b.name as breed_name 
             FROM user_dogs ud 
             LEFT JOIN breeds b ON ud.breed_id = b.id 
             WHERE ud.user_id = ? 
             ORDER BY ud.created_at DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error('Error fetching user dogs:', error);
        res.status(500).json({ error: 'Failed to fetch dogs' });
    }
});

app.post('/api/dogs', verifyToken, async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const { name, breed_id, age_months, weight_kg } = req.body;
        
        if (!name || !name.trim()) {
            return res.status(400).json({ error: 'Dog name is required' });
        }
        
        let parsedAge = null;
        if (age_months !== undefined && age_months !== null && age_months !== '') {
            parsedAge = parseInt(age_months, 10);
            if (isNaN(parsedAge) || parsedAge < 0) {
                return res.status(400).json({ error: 'Age must be a positive number' });
            }
        }

        let parsedWeight = null;
        if (weight_kg !== undefined && weight_kg !== null && weight_kg !== '') {
            parsedWeight = parseFloat(weight_kg);
            if (isNaN(parsedWeight) || parsedWeight < 0) {
                return res.status(400).json({ error: 'Weight must be a positive number' });
            }
        }

        let parsedBreedId = null;
        if (breed_id !== undefined && breed_id !== null && breed_id !== '') {
            parsedBreedId = parseInt(breed_id, 10);
            if (!isNaN(parsedBreedId)) {
                const [breeds] = await pool.query('SELECT id FROM breeds WHERE id = ?', [parsedBreedId]);
                if (breeds.length > 0) {
                    parsedBreedId = breeds[0].id;
                } else {
                    parsedBreedId = null;
                }
            }
        }

        const [result] = await pool.query(
            'INSERT INTO user_dogs (user_id, name, breed_id, age_months, weight_kg) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, name.trim(), parsedBreedId, parsedAge, parsedWeight]
        );

        res.status(201).json({ 
            message: 'Dog added successfully', 
            dogId: result.insertId 
        });
    } catch (error) {
        console.error('Error adding user dog:', error);
        res.status(500).json({ error: 'Failed to add dog' });
    }
});

app.get('/api/dogs/:id', verifyToken, async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const dogId = req.params.id;
        
        const [rows] = await pool.query(
            `SELECT ud.*, b.name as breed_name 
             FROM user_dogs ud 
             LEFT JOIN breeds b ON ud.breed_id = b.id 
             WHERE ud.id = ? AND ud.user_id = ?`,
            [dogId, req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Dog not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Error fetching dog details:', error);
        res.status(500).json({ error: 'Failed to fetch dog details' });
    }
});

app.put('/api/dogs/:id', verifyToken, async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const dogId = req.params.id;
        const { name, breed_id, age_months, weight_kg } = req.body;

        const [existing] = await pool.query(
            'SELECT id FROM user_dogs WHERE id = ? AND user_id = ?',
            [dogId, req.user.id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ error: 'Dog not found' });
        }

        if (!name || !name.trim()) {
            return res.status(400).json({ error: 'Dog name is required' });
        }

        let parsedAge = null;
        if (age_months !== undefined && age_months !== null && age_months !== '') {
            parsedAge = parseInt(age_months, 10);
            if (isNaN(parsedAge) || parsedAge < 0) {
                return res.status(400).json({ error: 'Age must be a positive number' });
            }
        }

        let parsedWeight = null;
        if (weight_kg !== undefined && weight_kg !== null && weight_kg !== '') {
            parsedWeight = parseFloat(weight_kg);
            if (isNaN(parsedWeight) || parsedWeight < 0) {
                return res.status(400).json({ error: 'Weight must be a positive number' });
            }
        }

        let parsedBreedId = null;
        if (breed_id !== undefined && breed_id !== null && breed_id !== '') {
            parsedBreedId = parseInt(breed_id, 10);
            if (!isNaN(parsedBreedId)) {
                const [breeds] = await pool.query('SELECT id FROM breeds WHERE id = ?', [parsedBreedId]);
                if (breeds.length > 0) {
                    parsedBreedId = breeds[0].id;
                } else {
                    parsedBreedId = null;
                }
            }
        }

        await pool.query(
            `UPDATE user_dogs 
             SET name = ?, breed_id = ?, age_months = ?, weight_kg = ? 
             WHERE id = ? AND user_id = ?`,
            [name.trim(), parsedBreedId, parsedAge, parsedWeight, dogId, req.user.id]
        );

        res.json({ message: 'Dog updated successfully' });
    } catch (error) {
        console.error('Error updating user dog:', error);
        res.status(500).json({ error: 'Failed to update dog' });
    }
});

app.delete('/api/dogs/:id', verifyToken, async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const dogId = req.params.id;

        const [existing] = await pool.query(
            'SELECT id FROM user_dogs WHERE id = ? AND user_id = ?',
            [dogId, req.user.id]
        );

        if (existing.length === 0) {
            return res.status(404).json({ error: 'Dog not found' });
        }

        await pool.query(
            'DELETE FROM user_dogs WHERE id = ? AND user_id = ?',
            [dogId, req.user.id]
        );

        res.json({ message: 'Dog deleted successfully' });
    } catch (error) {
        console.error('Error deleting user dog:', error);
        res.status(500).json({ error: 'Failed to delete dog' });
    }
});

// --- Personalized Dog Breed Recommendation ---

const breedTraitsMapping = {
    'Golden Retriever': { size: 'Large', activity: 'High', experience: 'First-time', climates: ['Moderate', 'Cold'], careTime: 'High', temperaments: ['Friendly', 'Playful', 'Calm'], children: 'Yes' },
    'Husky': { size: 'Large', activity: 'High', experience: 'Experienced', climates: ['Cold'], careTime: 'High', temperaments: ['Playful'], children: 'Yes' },
    'Pug': { size: 'Small', activity: 'Low', experience: 'First-time', climates: ['Moderate'], careTime: 'Medium', temperaments: ['Calm', 'Friendly', 'Playful'], children: 'Yes' },
    'Beagle': { size: 'Medium', activity: 'High', experience: 'First-time', climates: ['Moderate', 'Hot'], careTime: 'Medium', temperaments: ['Friendly', 'Playful'], children: 'Yes' },
    'French Bulldog': { size: 'Small', activity: 'Low', experience: 'First-time', climates: ['Moderate'], careTime: 'Medium', temperaments: ['Calm', 'Friendly', 'Playful'], children: 'Yes' },
    'Boxer': { size: 'Large', activity: 'High', experience: 'Some experience', climates: ['Moderate'], careTime: 'High', temperaments: ['Playful', 'Protective'], children: 'Yes' },
    'Shiba': { size: 'Medium', activity: 'Moderate', experience: 'Experienced', climates: ['Moderate', 'Cold'], careTime: 'Medium', temperaments: ['Calm', 'Protective'], children: 'No' },
    'Akita': { size: 'Large', activity: 'Moderate', experience: 'Experienced', climates: ['Cold'], careTime: 'High', temperaments: ['Calm', 'Protective'], children: 'No' },
    'Pomeranian': { size: 'Small', activity: 'Low', experience: 'First-time', climates: ['Moderate'], careTime: 'Medium', temperaments: ['Playful', 'Friendly'], children: 'Yes' },
    'Chihuahua': { size: 'Small', activity: 'Low', experience: 'Some experience', climates: ['Hot', 'Moderate'], careTime: 'Medium', temperaments: ['Playful', 'Protective'], children: 'No' },
    'Doberman': { size: 'Large', activity: 'High', experience: 'Experienced', climates: ['Moderate'], careTime: 'High', temperaments: ['Protective', 'Calm'], children: 'Yes' },
    'Rottweiler': { size: 'Large', activity: 'High', experience: 'Experienced', climates: ['Moderate', 'Cold'], careTime: 'High', temperaments: ['Protective', 'Calm'], children: 'Yes' },
    'Samoyed': { size: 'Large', activity: 'High', experience: 'Some experience', climates: ['Cold'], careTime: 'High', temperaments: ['Friendly', 'Playful'], children: 'Yes' },
    'Cardigan Corgi': { size: 'Medium', activity: 'Moderate', experience: 'First-time', climates: ['Moderate', 'Cold'], careTime: 'Medium', temperaments: ['Friendly', 'Playful'], children: 'Yes' },
    'Miniature Poodle': { size: 'Small', activity: 'Moderate', experience: 'First-time', climates: ['Moderate', 'Hot'], careTime: 'High', temperaments: ['Friendly', 'Playful', 'Calm'], children: 'Yes' }
};

app.post('/api/recommendations', verifyToken, async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        
        const {
            environment,
            homeSize,
            activityLevel,
            experience,
            preferredSize,
            climate,
            careTime,
            preferredTemperament,
            children
        } = req.body;

        if (!environment || !homeSize || !activityLevel || !experience || 
            !preferredSize || !climate || !careTime || !preferredTemperament || !children) {
            return res.status(400).json({ error: 'All questionnaire fields are required' });
        }

        const [breeds] = await pool.query('SELECT * FROM breeds LIMIT 100');
        if (breeds.length === 0) {
            return res.json({ recommendations: [] });
        }

        const scoredBreeds = breeds.map(breed => {
            const breedNameKey = Object.keys(breedTraitsMapping).find(k => 
                breed.name.toLowerCase().includes(k.toLowerCase()) || 
                k.toLowerCase().includes(breed.name.toLowerCase())
            );
            
            const traits = breedNameKey ? breedTraitsMapping[breedNameKey] : {
                size: breed.size_category || 'Medium',
                activity: 'Moderate',
                experience: 'Some experience',
                climates: ['Moderate'],
                careTime: 'Medium',
                temperaments: breed.temperament ? breed.temperament.split(',').map(t => t.trim()) : ['Friendly'],
                children: 'Yes'
            };

            let score = 0;
            const reasons = [];

            // 1. Environment (Max 20)
            if (environment === 'Apartment') {
                if (traits.size === 'Small') {
                    score += 20;
                    reasons.push('Perfect size for apartment living.');
                } else if (traits.size === 'Medium') {
                    score += 12;
                    reasons.push('Manageable size for apartments.');
                } else {
                    score += 5;
                    reasons.push('Large size makes apartment living tight.');
                }
            } else if (environment === 'House') {
                if (traits.size === 'Medium' || traits.size === 'Small') {
                    score += 20;
                    reasons.push('Great fit for average house environments.');
                } else {
                    score += 15;
                    reasons.push('Good fit for average houses.');
                }
            } else if (environment === 'House with large yard') {
                score += 20;
                reasons.push('Large yard provides plenty of space.');
            }

            // 2. Activity level (Max 20)
            if (activityLevel === traits.activity) {
                score += 20;
                reasons.push('Matches your activity level perfectly.');
            } else {
                const activityLevels = ['Low', 'Moderate', 'High'];
                const userIdx = activityLevels.indexOf(activityLevel);
                const breedIdx = activityLevels.indexOf(traits.activity);
                const diff = Math.abs(userIdx - breedIdx);
                if (diff === 1) {
                    score += 12;
                    reasons.push('Activity requirements are close to your lifestyle.');
                } else {
                    score += 5;
                    reasons.push('Energy level differences might require adaptation.');
                }
            }

            // 3. Size preference (Max 15)
            if (preferredSize === 'No preference') {
                score += 15;
            } else if (preferredSize === traits.size) {
                score += 15;
                reasons.push('Matches your size preference.');
            } else {
                const sizes = ['Small', 'Medium', 'Large', 'Giant'];
                const userIdx = sizes.indexOf(preferredSize);
                const breedIdx = sizes.indexOf(traits.size);
                const diff = Math.abs(userIdx - breedIdx);
                if (diff === 1) {
                    score += 8;
                } else {
                    score += 2;
                }
            }

            // 4. Experience (Max 10)
            const expLevels = ['First-time owner', 'Some experience', 'Experienced'];
            const userExpIdx = expLevels.indexOf(experience);
            
            let breedReq = traits.experience;
            if (breedReq === 'First-time') breedReq = 'First-time owner';
            const breedReqIdx = expLevels.indexOf(breedReq);

            if (userExpIdx >= breedReqIdx) {
                score += 10;
                reasons.push('Well-suited for your experience level.');
            } else {
                if (breedReq === 'Experienced') {
                    score += (userExpIdx === 1 ? 6 : 2);
                    reasons.push('This breed usually requires a more experienced handler.');
                } else {
                    score += 4;
                    reasons.push('Might pose minor training challenges.');
                }
            }

            // 5. Climate (Max 10)
            if (traits.climates.includes(climate)) {
                score += 10;
                reasons.push('Highly suitable for your local climate.');
            } else if (traits.climates.includes('Moderate') || climate === 'Moderate') {
                score += 6;
                reasons.push('Adaptable to the climate.');
            } else {
                score += 2;
                reasons.push('Extra care required due to climate variations.');
            }

            // 6. Care-time (Max 10)
            const timeLevels = ['Low', 'Medium', 'High'];
            const userTimeIdx = timeLevels.indexOf(careTime);
            const breedTimeIdx = timeLevels.indexOf(traits.careTime);

            if (userTimeIdx >= breedTimeIdx) {
                score += 10;
                reasons.push('Time commitment fits your schedule.');
            } else {
                if (traits.careTime === 'High') {
                    score += (userTimeIdx === 1 ? 6 : 2);
                    reasons.push('Requires significant care and attention.');
                } else {
                    score += 4;
                    reasons.push('Needs moderate grooming/exercise time.');
                }
            }

            // 7. Temperament (Max 10)
            if (preferredTemperament === 'No preference') {
                score += 10;
            } else if (traits.temperaments.includes(preferredTemperament)) {
                score += 10;
                reasons.push(`Known for being very ${preferredTemperament.toLowerCase()}.`);
            } else {
                score += 3;
            }

            // 8. Children (Max 5)
            if (children === 'Yes') {
                if (traits.children === 'Yes') {
                    score += 5;
                    reasons.push('Excellent temperament around children.');
                } else {
                    score += 1;
                    reasons.push('Supervision recommended around small kids.');
                }
            } else {
                score += 5;
            }

            const explanation = reasons.slice(0, 3).join(' ');

            return {
                breedId: breed.id,
                breedName: breed.name,
                score,
                reason: explanation,
                countryOfOrigin: breed.country_of_origin || breed.origin || 'Unknown',
                behaviorTraits: breed.behavior_traits || breed.behavior || 'N/A',
                lifeExpectancy: breed.life_expectancy || 'N/A'
            };
        });

        scoredBreeds.sort((a, b) => b.score - a.score);
        const recommendations = scoredBreeds.slice(0, 3);

        res.json({ recommendations });
    } catch (error) {
        console.error('Error generating breed recommendation:', error);
        res.status(500).json({ error: 'Failed to generate recommendations' });
    }
});

// --- AI Endpoints (Groq API - Free and Extremely Fast) ---
const GROQ_API_KEY = process.env.GROQ_API_KEY;

app.post('/api/chat', optionalVerifyToken, upload.single('image'), async (req, res) => {
    try {
        const { message, language } = req.body;
        const file = req.file;

        if (!message && !file) return res.status(400).json({ error: 'Message or image is required' });

        const langText = language === 'vi' ? 'in Vietnamese (Tiếng Việt)' : 'in English';
        let reply = '';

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

            reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Woof! I'm happy to help.";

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
            if (!response.ok) {
                throw new Error(`Groq API error: ${data.error?.message || JSON.stringify(data)}`);
            }
            reply = data.choices?.[0]?.message?.content || "Woof! I'm happy to help.";
        }

        // Save chat history for logged-in users
        if (req.user && req.user.id && pool) {
            try {
                const userQuery = file 
                    ? (message ? `[Image] ${message}` : '[Image uploaded]') 
                    : message;
                await pool.query(
                    'INSERT INTO ai_chat_history (user_id, user_query, bot_response) VALUES (?, ?, ?)',
                    [req.user.id, userQuery, reply]
                );
            } catch (dbErr) {
                console.error('Error saving chat history:', dbErr);
            }
        }

        return res.json({ reply });
    } catch (error) {
        console.error('Error in /api/chat:', error);
        res.status(500).json({ error: 'Failed to get AI response' });
    }
});

// --- Chat History Protected Endpoints ---

app.get('/api/chat/history', verifyToken, async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const [rows] = await pool.query(
            `SELECT id, user_query AS userQuery, bot_response AS botResponse, timestamp 
             FROM ai_chat_history 
             WHERE user_id = ? 
             ORDER BY timestamp DESC, id DESC 
             LIMIT 50`,
            [req.user.id]
        );
        res.json({ history: rows });
    } catch (error) {
        console.error('Error fetching chat history:', error);
        res.status(500).json({ error: 'Failed to fetch chat history' });
    }
});

app.delete('/api/chat/history/:id', verifyToken, async (req, res) => {
    try {
        if (!pool) return res.status(500).json({ error: 'Database not initialized' });
        const historyId = req.params.id;
        const [result] = await pool.query(
            'DELETE FROM ai_chat_history WHERE id = ? AND user_id = ?',
            [historyId, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Chat history record not found or unauthorized' });
        }

        res.json({ message: 'Chat history deleted successfully' });
    } catch (error) {
        console.error('Error deleting chat history record:', error);
        res.status(500).json({ error: 'Failed to delete chat history' });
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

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

        // --- Database Migration Checks ---
        const [columns] = await poolConnection.query('SHOW COLUMNS FROM breeds');
        const colNames = columns.map(c => c.Field);
        
        if (colNames.includes('origin') && !colNames.includes('country_of_origin')) {
            console.log('Migrating breeds table: renaming origin to country_of_origin...');
            await poolConnection.query('ALTER TABLE breeds CHANGE COLUMN origin country_of_origin VARCHAR(100)');
        }
        if (colNames.includes('behavior') && !colNames.includes('behavior_traits')) {
            console.log('Migrating breeds table: renaming behavior to behavior_traits...');
            await poolConnection.query('ALTER TABLE breeds CHANGE COLUMN behavior behavior_traits TEXT');
        }
        if (!colNames.includes('temperament')) {
            console.log('Migrating breeds table: adding temperament column...');
            await poolConnection.query('ALTER TABLE breeds ADD COLUMN temperament TEXT');
        }
        if (!colNames.includes('care_requirements')) {
            console.log('Migrating breeds table: adding care_requirements column...');
            await poolConnection.query('ALTER TABLE breeds ADD COLUMN care_requirements TEXT');
        }
        if (!colNames.includes('image_url')) {
            console.log('Migrating breeds table: adding image_url column...');
            await poolConnection.query('ALTER TABLE breeds ADD COLUMN image_url VARCHAR(255)');
        }
        if (!colNames.includes('size_category')) {
            console.log('Migrating breeds table: adding size_category column...');
            await poolConnection.query("ALTER TABLE breeds ADD COLUMN size_category ENUM('Small', 'Medium', 'Large', 'Giant')");
        }
        if (!colNames.includes('activity_level')) {
            console.log('Migrating breeds table: adding activity_level column...');
            await poolConnection.query("ALTER TABLE breeds ADD COLUMN activity_level ENUM('Low', 'Moderate', 'High') DEFAULT 'Moderate'");
        }
        if (!colNames.includes('experience_level')) {
            console.log('Migrating breeds table: adding experience_level column...');
            await poolConnection.query("ALTER TABLE breeds ADD COLUMN experience_level ENUM('First-time', 'Some experience', 'Experienced') DEFAULT 'Some experience'");
        }
        if (!colNames.includes('climate_suitability')) {
            console.log('Migrating breeds table: adding climate_suitability column...');
            await poolConnection.query("ALTER TABLE breeds ADD COLUMN climate_suitability VARCHAR(255) DEFAULT 'Moderate'");
        }
        if (!colNames.includes('care_time')) {
            console.log('Migrating breeds table: adding care_time column...');
            await poolConnection.query("ALTER TABLE breeds ADD COLUMN care_time ENUM('Low', 'Medium', 'High') DEFAULT 'Medium'");
        }
        if (!colNames.includes('children_friendly')) {
            console.log('Migrating breeds table: adding children_friendly column...');
            await poolConnection.query("ALTER TABLE breeds ADD COLUMN children_friendly ENUM('Yes', 'No') DEFAULT 'Yes'");
        }

        // Seed basic breeds if empty
        const [rows] = await poolConnection.query('SELECT COUNT(*) as count FROM breeds');
        if (rows[0].count === 0) {
            console.log('Database is empty. Fetching ~100 breeds with images from TheDogAPI...');
            try {
                const response = await fetch('https://api.thedogapi.com/v1/breeds?limit=100');
                const data = await response.json();
                
                for (const dog of data) {
                    // Approximate size category from weight
                    let sizeCat = 'Medium';
                    const weightStr = dog.weight?.metric || '';
                    if (weightStr) {
                        const weightVal = parseInt(weightStr.split('-')[0].trim());
                        if (weightVal <= 10) sizeCat = 'Small';
                        else if (weightVal > 10 && weightVal <= 25) sizeCat = 'Medium';
                        else if (weightVal > 25 && weightVal <= 45) sizeCat = 'Large';
                        else if (weightVal > 45) sizeCat = 'Giant';
                    }

                    await poolConnection.query(`
                        INSERT INTO breeds (name, country_of_origin, behavior_traits, life_expectancy, temperament, care_requirements, size_category, activity_level, experience_level, climate_suitability, care_time, children_friendly, image_url)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `, [
                        dog.name || 'Unknown Breed',
                        dog.origin || 'Unknown',
                        dog.bred_for || dog.temperament || 'Friendly and devoted',
                        dog.life_span || '10-12 years',
                        dog.temperament || 'Friendly, Playful',
                        'Regular grooming and exercise',
                        sizeCat,
                        'Moderate',
                        'Some experience',
                        'Moderate',
                        'Medium',
                        'Yes',
                        dog.image?.url || ''
                    ]);
                }
                console.log('Successfully inserted ~100 breeds with images into the database.');
            } catch (err) {
                console.error('Failed to fetch from API, falling back to basic seed...', err);
                await poolConnection.query(`
                    INSERT INTO breeds (name, country_of_origin, behavior_traits, life_expectancy, temperament, care_requirements, size_category, activity_level, experience_level, climate_suitability, care_time, children_friendly)
                    VALUES 
                        ('Golden Retriever', 'Scotland', 'Intelligent, friendly, and devoted', '10-12 years', 'Friendly, Playful, Calm', 'Regular grooming and daily exercise', 'Large', 'High', 'First-time', 'Moderate, Cold', 'High', 'Yes')
                `);
            }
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

        // Extract optional JWT token to associate with user
        const authHeader = req.headers['authorization'];
        let userId = null;
        if (authHeader) {
            const parts = authHeader.split(' ');
            if (parts.length === 2 && parts[0] === 'Bearer') {
                const token = parts[1];
                try {
                    const decoded = jwt.verify(token, JWT_SECRET);
                    userId = decoded.id;
                } catch (e) {
                    console.log("Optional auth token invalid in search:", e.message);
                }
            }
        }

        // Save search to analytics
        if (query && query.trim()) {
            try {
                await pool.query('INSERT INTO search_analytics (user_id, search_query) VALUES (?, ?)', [userId, query.trim()]);
            } catch (err) {
                console.error('Failed to save search analytics:', err);
            }
        }
        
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
            const fallback = breedNameKey ? breedTraitsMapping[breedNameKey] : null;

            // Extract traits from DB with fallback support
            const size = breed.size_category || fallback?.size || 'Medium';
            const activity = breed.activity_level || fallback?.activity || 'Moderate';
            const experienceReq = breed.experience_level || fallback?.experience || 'Some experience';
            
            let climates = ['Moderate'];
            if (breed.climate_suitability) {
                climates = breed.climate_suitability.split(',').map(s => s.trim());
            } else if (fallback?.climates) {
                climates = fallback.climates;
            }

            const careTimeVal = breed.care_time || fallback?.careTime || 'Medium';

            let temperaments = ['Friendly'];
            if (breed.temperament) {
                temperaments = breed.temperament.split(',').map(t => t.trim());
            } else if (fallback?.temperaments) {
                temperaments = fallback.temperaments;
            }

            const childrenVal = breed.children_friendly || fallback?.children || 'Yes';

            const traits = {
                size,
                activity,
                experience: experienceReq,
                climates,
                careTime: careTimeVal,
                temperaments,
                children: childrenVal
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
                let userIdx = activityLevels.indexOf(activityLevel);
                let breedIdx = activityLevels.indexOf(traits.activity);
                if (userIdx === -1) userIdx = 1;
                if (breedIdx === -1) breedIdx = 1;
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
                let userIdx = sizes.indexOf(preferredSize);
                let breedIdx = sizes.indexOf(traits.size);
                if (userIdx === -1) userIdx = 1;
                if (breedIdx === -1) breedIdx = 1;
                const diff = Math.abs(userIdx - breedIdx);
                if (diff === 1) {
                    score += 8;
                } else {
                    score += 2;
                }
            }

            // 4. Experience (Max 10)
            const expLevels = ['First-time owner', 'Some experience', 'Experienced'];
            let userExpIdx = expLevels.indexOf(experience);
            if (userExpIdx === -1) userExpIdx = 1;
            
            let breedReq = traits.experience;
            if (breedReq === 'First-time') breedReq = 'First-time owner';
            let breedReqIdx = expLevels.indexOf(breedReq);
            if (breedReqIdx === -1) breedReqIdx = 1;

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
            let userTimeIdx = timeLevels.indexOf(careTime);
            let breedTimeIdx = timeLevels.indexOf(traits.careTime);
            if (userTimeIdx === -1) userTimeIdx = 1;
            if (breedTimeIdx === -1) breedTimeIdx = 1;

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
            
            // Safe score clamping and rounding
            score = Math.round(score);
            if (isNaN(score) || score < 0) score = 0;
            if (score > 100) score = 100;

            return {
                breedId: breed.id,
                breedName: breed.name,
                score,
                reason: explanation || 'Good general fit for your lifestyle.',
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

app.post('/api/nutrition', async (req, res) => {
    try {
        const { breed, ageMonths, weightKg, activityLevel, language } = req.body;
        if (!breed || !ageMonths || !weightKg || !activityLevel) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const GROQ_API_KEY = process.env.GROQ_API_KEY;
        if (!GROQ_API_KEY) return res.status(500).json({ error: 'Missing GROQ_API_KEY' });

        const langText = language === 'vi' ? 'Vietnamese' : 'English';
        const systemPrompt = `Act as an expert veterinary nutritionist. Create a daily nutrition plan and feeding schedule for a dog with the following details:
Breed: ${breed}
Age: ${ageMonths} months
Weight: ${weightKg} kg
Activity Level: ${activityLevel}

You MUST output your response in ${langText}.
Respond ONLY with a valid JSON object matching this exact schema, do not include markdown, explanations or think tags:
{
  "dailyCalories": "e.g. 800 kcal",
  "foodTypeRecommendation": "e.g. High-protein dry kibble mixed with wet food",
  "schedule": [
    { "time": "08:00", "meal": "1 cup dry kibble" },
    { "time": "18:00", "meal": "1 cup dry kibble + 1/2 can wet food" }
  ],
  "tips": ["Tip 1", "Tip 2"]
}`;

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: systemPrompt }],
                temperature: 0.2
            })
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || 'Groq API Error');

        let aiText = data.choices?.[0]?.message?.content || '{}';
        aiText = aiText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        aiText = aiText.replace(/```json/gi, '').replace(/```/g, '').trim();
        
        let plan;
        try {
            plan = JSON.parse(aiText);
        } catch(e) {
            console.error("AI didn't return valid JSON. Text was:", aiText);
            return res.status(500).json({ error: 'Failed to parse AI response' });
        }

        res.json(plan);
    } catch (error) {
        console.error('Nutrition API Error:', error);
        res.status(500).json({ error: 'Failed to generate nutrition plan' });
    }
});

app.listen(port, async () => {
    console.log(`Server is running on port ${port}`);
    await initializeDatabase();
});

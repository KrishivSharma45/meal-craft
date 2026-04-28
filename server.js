// =====================================================
//  MealCraft — Backend Server (SQLite + JWT)
//  Handles user auth, profile, and meal history
// =====================================================

const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'mealcraft_secret_key_2026';

// -------- Database Setup --------
const db = new Database(path.join(__dirname, 'mealcraft.db'));
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        age INTEGER DEFAULT 0,
        diet TEXT DEFAULT '',
        calorieGoal INTEGER DEFAULT 2000,
        allergies TEXT DEFAULT '',
        createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        date TEXT NOT NULL,
        meals TEXT NOT NULL,
        totalCalories INTEGER DEFAULT 0,
        createdAt TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (userId) REFERENCES users(id)
    );
`);

console.log('  [DB] SQLite database initialized (mealcraft.db)');

// -------- Middleware --------
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// -------- Helper: Generate JWT --------
function generateToken(user) {
    return jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
}

// -------- Helper: Verify JWT --------
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token.' });
    }
}

// ========================================
//  API ROUTES
// ========================================

// POST /api/signup — Register a new user
app.post('/api/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required.' });
        }
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        // Check duplicate email
        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
        if (existing) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const stmt = db.prepare(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)'
        );
        const result = stmt.run(name, email.toLowerCase(), hashedPassword);

        const user = { id: result.lastInsertRowid, name, email: email.toLowerCase() };
        const token = generateToken(user);

        console.log(`  [AUTH] New user registered: ${email}`);

        res.status(201).json({
            message: 'Account created successfully!',
            token,
            user: { id: user.id, email: user.email, name: user.name }
        });
    } catch (err) {
        console.error('  [ERROR] Signup:', err.message);
        res.status(500).json({ error: 'Server error. Please try again.' });
    }
});

// POST /api/login — Authenticate user
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        // Find user
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const token = generateToken(user);

        console.log(`  [AUTH] User logged in: ${email}`);

        res.json({
            message: 'Login successful!',
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                age: user.age || '',
                diet: user.diet || '',
                calorieGoal: user.calorieGoal || 2000,
                allergies: user.allergies || ''
            }
        });
    } catch (err) {
        console.error('  [ERROR] Login:', err.message);
        res.status(500).json({ error: 'Server error. Please try again.' });
    }
});

// GET /api/profile - Get user profile
app.get('/api/profile', verifyToken, (req, res) => {
    try {
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(req.user.email);
        if (!user) return res.status(404).json({ error: 'User not found.' });
        res.json({
            id: user.id,
            email: user.email,
            name: user.name,
            age: user.age || 20,
            dietPreference: user.diet || 'Vegetarian',
            dailyCalorieGoal: user.calorieGoal || 2000,
            allergies: user.allergies ? user.allergies.split(',') : []
        });
    } catch (err) {
        console.error('  [ERROR] Get Profile:', err.message);
        res.status(500).json({ error: 'Server error.' });
    }
});

// PUT /api/profile — Update user profile
app.put('/api/profile', verifyToken, (req, res) => {
    try {
        const email = req.user.email;
        const { name, age, diet, calorieGoal, allergies } = req.body;

        // Check user exists
        const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        // Build dynamic update
        const updates = [];
        const values = [];

        if (name !== undefined) { updates.push('name = ?'); values.push(name); }
        if (age !== undefined) { updates.push('age = ?'); values.push(Number(age)); }
        if (diet !== undefined) { updates.push('diet = ?'); values.push(diet); }
        if (calorieGoal !== undefined) { updates.push('calorieGoal = ?'); values.push(Number(calorieGoal)); }
        if (allergies !== undefined) { updates.push('allergies = ?'); values.push(allergies); }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update.' });
        }

        values.push(email);
        const sql = `UPDATE users SET ${updates.join(', ')} WHERE email = ?`;
        db.prepare(sql).run(...values);

        console.log(`  [PROFILE] Updated profile for: ${email}`);
        res.json({ message: 'Profile updated successfully!' });
    } catch (err) {
        console.error('  [ERROR] Profile:', err.message);
        res.status(500).json({ error: 'Server error. Please try again.' });
    }
});

const mockRecipes = [
    { name: "Masala Dosa", mealType: "Breakfast", cuisine: "South Indian", category: "Vegetarian", calories: 250, prepTimeMinutes: 30, ingredients: ["Rice batter", "Potato", "Onion"] },
    { name: "Egg Bhurji", mealType: "Breakfast", cuisine: "Indian", category: "Non-Vegetarian", calories: 220, prepTimeMinutes: 10, ingredients: ["Eggs", "Onion", "Tomato"] },
    { name: "Smoothie Bowl", mealType: "Breakfast", cuisine: "Continental", category: "Vegan", calories: 280, prepTimeMinutes: 10, ingredients: ["Banana", "Almond milk", "Chia seeds"] },
    { name: "Chicken Biryani", mealType: "Lunch", cuisine: "Hyderabadi", category: "Non-Vegetarian", calories: 550, prepTimeMinutes: 60, ingredients: ["Chicken", "Rice", "Yogurt"] },
    { name: "Paneer Butter Masala + Roti", mealType: "Dinner", cuisine: "North Indian", category: "Vegetarian", calories: 500, prepTimeMinutes: 35, ingredients: ["Paneer", "Tomato", "Wheat flour"] },
    { name: "Fruit Salad", mealType: "Snack", cuisine: "Healthy", category: "Vegan", calories: 120, prepTimeMinutes: 10, ingredients: ["Apple", "Banana", "Orange"] },
    { name: "Butter Chicken + Naan", mealType: "Dinner", cuisine: "North Indian", category: "Non-Vegetarian", calories: 620, prepTimeMinutes: 45, ingredients: ["Chicken", "Tomato", "Butter", "Wheat flour"] }
];

app.get('/api/recipes', (req, res) => res.json(mockRecipes));

app.get('/api/recommendations', verifyToken, (req, res) => {
    const user = db.prepare('SELECT diet FROM users WHERE email = ?').get(req.user.email);
    const pref = user && user.diet ? user.diet.toLowerCase() : 'vegetarian';
    const recs = mockRecipes.filter(r => {
        const cat = r.category.toLowerCase();
        if (pref === 'vegan') return cat === 'vegan';
        if (pref === 'vegetarian') return cat === 'vegetarian' || cat === 'vegan';
        return true; // non-veg gets everything
    });
    res.json(recs);
});

app.get('/api/dailyPlan', verifyToken, (req, res) => {
    const user = db.prepare('SELECT diet FROM users WHERE email = ?').get(req.user.email);
    const pref = user && user.diet ? user.diet.toLowerCase() : 'vegetarian';
    const recs = mockRecipes.filter(r => {
        const cat = r.category.toLowerCase();
        if (pref === 'vegan') return cat === 'vegan';
        if (pref === 'vegetarian') return cat === 'vegetarian' || cat === 'vegan';
        return true;
    });
    res.json({
        totalCalories: recs.reduce((sum, r) => sum + r.calories, 0),
        meals: recs.slice(0, 3)
    });
});

app.get('/api/weeklyPlan', verifyToken, (req, res) => {
    const user = db.prepare('SELECT diet FROM users WHERE email = ?').get(req.user.email);
    const pref = user && user.diet ? user.diet.toLowerCase() : 'vegetarian';
    const recs = mockRecipes.filter(r => {
        const cat = r.category.toLowerCase();
        if (pref === 'vegan') return cat === 'vegan';
        if (pref === 'vegetarian') return cat === 'vegetarian' || cat === 'vegan';
        return true;
    });
    res.json([
        { date: "Monday", totalCalories: 1500, meals: recs.slice(0, 3) },
        { date: "Tuesday", totalCalories: 1600, meals: recs.slice(0, 3) }
    ]);
});

// POST /api/history — Save a daily meal plan
app.post('/api/history', (req, res) => {
    try {
        const { userId, date, meals, totalCalories } = req.body;

        if (!userId || !date || !meals) {
            return res.status(400).json({ error: 'userId, date, and meals are required.' });
        }

        const mealsStr = typeof meals === 'string' ? meals : JSON.stringify(meals);

        // Upsert: replace if same user+date exists
        const existing = db.prepare('SELECT id FROM history WHERE userId = ? AND date = ?').get(userId, date);
        if (existing) {
            db.prepare('UPDATE history SET meals = ?, totalCalories = ? WHERE id = ?')
              .run(mealsStr, totalCalories || 0, existing.id);
        } else {
            db.prepare('INSERT INTO history (userId, date, meals, totalCalories) VALUES (?, ?, ?, ?)')
              .run(userId, date, mealsStr, totalCalories || 0);
        }

        console.log(`  [HISTORY] Saved plan for user ${userId} on ${date}`);
        res.json({ message: 'Meal plan saved!' });
    } catch (err) {
        console.error('  [ERROR] History save:', err.message);
        res.status(500).json({ error: 'Server error. Please try again.' });
    }
});

// GET /api/history/:userId — Get last 7 days of meal plans
app.get('/api/history/:userId', (req, res) => {
    try {
        const { userId } = req.params;

        const rows = db.prepare(
            'SELECT * FROM history WHERE userId = ? ORDER BY date DESC LIMIT 7'
        ).all(Number(userId));

        // Parse meals JSON back
        const history = rows.map(row => ({
            id: row.id,
            userId: row.userId,
            date: row.date,
            meals: JSON.parse(row.meals),
            totalCalories: row.totalCalories,
            createdAt: row.createdAt
        }));

        res.json(history);
    } catch (err) {
        console.error('  [ERROR] History fetch:', err.message);
        res.status(500).json({ error: 'Server error. Please try again.' });
    }
});

// GET /api/users — List all users (admin/demo)
app.get('/api/users', (req, res) => {
    const users = db.prepare('SELECT id, name, email, age, diet, calorieGoal, allergies, createdAt FROM users').all();
    res.json(users);
});

// -------- Graceful shutdown --------
process.on('SIGINT', () => {
    db.close();
    console.log('\n  [DB] Database connection closed.');
    process.exit(0);
});

// -------- Start Server --------
app.listen(PORT, () => {
    console.log('');
    console.log('  +==============================================+');
    console.log('  |                                              |');
    console.log('  |    MealCraft Server (SQLite + JWT)           |');
    console.log(`  |    http://localhost:${PORT}                      |`);
    console.log('  |                                              |');
    console.log('  +==============================================+');
    console.log('');
    console.log('  [DB]  SQLite: mealcraft.db');
    console.log('  [API] POST /api/signup       — Register');
    console.log('  [API] POST /api/login        — Login (JWT)');
    console.log('  [API] PUT  /api/profile      — Update profile');
    console.log('  [API] POST /api/history      — Save meal plan');
    console.log('  [API] GET  /api/history/:id  — Get 7-day history');
    console.log('  [API] GET  /api/users        — List all users');
    console.log('');
});

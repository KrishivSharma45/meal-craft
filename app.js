const API_BASE = 'http://localhost:3000';

// Global State
let currentUser = null;
let allRecipes = [];
let recommendedRecipes = [];
let currentToken = localStorage.getItem('token') || null;
let currentGoalMode = 'maintain';
let baseCalorieGoal = 2000;

// ==========================================
//  INITIALIZATION & LISTENERS
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    checkAuth();

    // Forms
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    document.getElementById('profileForm').addEventListener('submit', handleProfileSetup);

    // Navigation
    document.querySelectorAll('.nav-item[data-section]').forEach(btn => {
        btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });

    // Filters
    document.querySelectorAll('.filter-pills .pill').forEach(pill => {
        pill.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-pills .pill').forEach(p => p.classList.remove('active'));
            e.target.classList.add('active');
            renderRecipes(e.target.dataset.filter);
        });
    });

    // Search
    document.getElementById('recipeSearch').addEventListener('input', (e) => {
        searchRecipes(e.target.value);
    });

    // Animations initialization
    initScrollAnimations();

    // Landing Page Navbar Scroll
    window.addEventListener('scroll', () => {
        const nav = document.getElementById('landingNav');
        if(nav) {
            if(window.scrollY > 50) nav.classList.add('scrolled');
            else nav.classList.remove('scrolled');
        }
    });
});

// ==========================================
//  THEME & ANIMATIONS
// ==========================================
function initTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        updateThemeUI(true);
    } else {
        updateThemeUI(false);
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeUI(isDark);
}

function updateThemeUI(isDark) {
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
        btn.innerHTML = isDark ? '<span>☀️ Light Mode</span>' : '<span>🌓 Dark Mode</span>';
    }
}

function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                if(entry.target.classList.contains('step-card')) {
                    entry.target.classList.add('animate-in');
                } else {
                    entry.target.style.opacity = 1;
                    entry.target.style.transform = 'translateY(0)';
                }
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.glass-card, .step-card').forEach(card => {
        if(!card.classList.contains('step-card')) {
            card.style.opacity = 0;
            card.style.transform = 'translateY(20px)';
        }
        observer.observe(card);
    });
}

// ==========================================
//  AUTHENTICATION
// ==========================================
function checkAuth() {
    if (currentToken) {
        const landing = document.getElementById('landingPage');
        if (landing) landing.classList.add('hidden');
        fetchProfile();
    } else {
        const landing = document.getElementById('landingPage');
        if (landing) landing.classList.remove('hidden');
        document.getElementById('app').classList.add('hidden');
    }
}

function switchAuthTab(tab) {
    document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.auth-form-content').forEach(f => f.classList.add('hidden'));

    if (tab === 'login') {
        document.getElementById('loginTab').classList.add('active');
        document.getElementById('loginForm').classList.remove('hidden');
    } else {
        document.getElementById('signupTab').classList.add('active');
        document.getElementById('signupForm').classList.remove('hidden');
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const height = parseFloat(document.getElementById('signupHeight').value);
    const weight = parseFloat(document.getElementById('signupWeight').value);
    const calorieGoal = parseInt(document.getElementById('signupCalorieGoal').value);
    const diet = document.getElementById('signupDiet').value;
    const personalGoal = document.getElementById('signupGoal').value;

    try {
        const res = await fetch(`${API_BASE}/api/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                name, email, password, 
                height, weight, calorieGoal, 
                diet, personalGoal 
            })
        });
        const data = await res.json();
        
        if (res.ok) {
            currentToken = "dummy-token"; // C++ doesn't do JWT yet
            localStorage.setItem('token', currentToken);
            document.getElementById('authModal').classList.remove('active');
            fetchProfile(); // Unified flow: go straight to dashboard
        } else {
            document.getElementById('signupError').innerText = data.error || 'Signup failed';
        }
    } catch (err) {
        console.error(err);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pwd = document.getElementById('loginPassword').value;

    try {
        const res = await fetch(`${API_BASE}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pwd })
        });
        const data = await res.json();
        
        if (res.ok) {
            currentToken = "dummy-token";
            localStorage.setItem('token', currentToken);
            document.getElementById('authModal').classList.remove('active');
            fetchProfile();
        } else {
            document.getElementById('loginError').innerText = data.error || 'Login failed';
        }
    } catch (err) {
        console.error(err);
    }
}

function logoutUser() {
    localStorage.removeItem('token');
    currentToken = null;
    currentUser = null;
    document.getElementById('app').classList.add('hidden');
    const landing = document.getElementById('landingPage');
    if (landing) landing.classList.remove('hidden');
    // Clear UI
}

// ==========================================
//  DATA FETCHING & UI UPDATES
// ==========================================
async function fetchProfile() {
    try {
        const res = await fetch(`${API_BASE}/api/profile`, {
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        if (res.ok) {
            currentUser = await res.json();
            baseCalorieGoal = Number(currentUser.dailyCalorieGoal);
            updateUI();
            fetchAllData();
        } else {
            logoutUser();
        }
    } catch (err) { console.error(err); }
}

async function handleProfileSetup(e) {
    e.preventDefault();
    const name = document.getElementById('userName').value;
    const age = document.getElementById('userAge').value;
    const diet = document.querySelector('input[name="diet"]:checked').value;
    const calorieGoal = document.getElementById('calorieGoal').value;
    const allergiesStr = document.getElementById('allergies').value;

    try {
        await fetch(`${API_BASE}/api/profile`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({
                name, age, diet, calorieGoal, allergies: allergiesStr
            })
        });
        document.getElementById('profileModal').classList.remove('active');
        fetchProfile();
    } catch (err) { console.error(err); }
}

async function fetchAllData() {
    try {
        const [recipesRes, recsRes] = await Promise.all([
            fetch(`${API_BASE}/api/recipes`, { headers: {'Authorization': `Bearer ${currentToken}`} }),
            fetch(`${API_BASE}/api/recommendations`, { headers: {'Authorization': `Bearer ${currentToken}`} })
        ]);
        
        allRecipes = await recipesRes.json();
        recommendedRecipes = await recsRes.json();
        
        document.getElementById('dashRecipes').innerText = allRecipes.length;
        renderRecipes('all');
        renderRecommendations();
        generateAndShowDailyPlan();
    } catch (err) { console.error(err); }
}

function updateUI() {
    document.getElementById('app').classList.remove('hidden');
    const landing = document.getElementById('landingPage');
    if (landing) landing.classList.add('hidden');
    
    // Sidebar
    document.getElementById('sidebarName').innerText = currentUser.name || 'User';
    document.getElementById('sidebarAvatar').innerText = (currentUser.name || 'U')[0].toUpperCase();
    document.getElementById('sidebarDiet').innerText = currentUser.dietPreference || 'Vegetarian';
    
    // Dashboard Gen
    document.getElementById('greetingText').innerHTML = `Welcome back, ${currentUser.name} 👋`;
    const emailStr = currentUser.email || `${currentUser.name.split(' ')[0].toLowerCase()}@mealcraft.app`;
    document.getElementById('profileEmailSubtitle').innerText = emailStr;
    document.getElementById('dashGoal').innerText = Number(currentUser.dailyCalorieGoal).toLocaleString();
    
    // Diet Mode
    if (currentUser.dietPreference) {
        document.querySelectorAll('.goal-bar .goal-pill[data-diet-mode]').forEach(p => p.classList.remove('active'));
        const pill = document.querySelector(`.goal-pill[data-diet-mode="${currentUser.dietPreference.toLowerCase()}"]`);
        if (pill) pill.classList.add('active');
        
        let icon = '🥬';
        let label = 'Vegetarian';
        if (currentUser.dietPreference.toLowerCase() === 'non-vegetarian') { icon = '🍗'; label = 'Non-Veg'; }
        else if (currentUser.dietPreference.toLowerCase() === 'vegan') { icon = '🌱'; label = 'Vegan'; }
        
        const status = document.getElementById('dietModeStatus');
        if (status) status.innerHTML = `${icon} Currently planning <strong>${label}</strong> meals`;
    }
    
    // Profile section
    document.getElementById('profileAvatarLg').innerText = (currentUser.name || 'U')[0].toUpperCase();
    document.getElementById('profName').innerText = currentUser.name;
    document.getElementById('profAge').innerText = currentUser.age;
    document.getElementById('profDiet').innerText = currentUser.dietPreference;
    document.getElementById('profCal').innerText = currentUser.dailyCalorieGoal + ' kcal';
    const algs = Array.isArray(currentUser.allergies) ? currentUser.allergies.join(', ') : currentUser.allergies;
    document.getElementById('profAllergies').innerText = algs || 'None';
}

function switchSection(sectionId) {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    const navBtn = document.querySelector(`.nav-item[data-section="${sectionId}"]`);
    if (navBtn) navBtn.classList.add('active');
    
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(`section${sectionId.charAt(0).toUpperCase() + sectionId.slice(1)}`).classList.add('active');

    if (sectionId === 'favorites') renderFavorites();
}

// ==========================================
//  RENDERING RECIPES & CARDS
// ==========================================
function renderRecipes(filter = 'all', overrideQuery = '') {
    const grid = document.getElementById('recipesGrid');
    grid.innerHTML = '';
    
    let toShow = allRecipes;
    
    if (overrideQuery) {
        toShow = allRecipes.filter(r => r.name.toLowerCase().includes(overrideQuery.toLowerCase()) || r.cuisine.toLowerCase().includes(overrideQuery.toLowerCase()));
    } else if (filter !== 'all') {
        toShow = allRecipes.filter(r => r.mealType.toLowerCase() === filter);
    }
    
    if (toShow.length === 0) {
        grid.innerHTML = `<p style="color:var(--text-muted); padding:30px;">No recipes mapping to criteria.</p>`;
        return;
    }
    
    toShow.forEach(r => {
        grid.appendChild(createRecipeCard(r));
    });
}

function searchRecipes(query) {
    renderRecipes('all', query);
}

function renderRecommendations() {
    const grid = document.getElementById('recommendationsGrid');
    grid.innerHTML = '';
    recommendedRecipes.forEach(r => {
        grid.appendChild(createRecipeCard(r));
    });
}

function getBadgeStyle(mealType) {
    const type = mealType.toLowerCase();
    if (type.includes('breakfast')) return 'background: rgba(251, 191, 36, 0.9); color: #1a1500;';
    if (type.includes('lunch'))     return 'background: rgba(52, 211, 153, 0.9); color: #002a1a;';
    if (type.includes('dinner'))    return 'background: rgba(13, 148, 136, 0.9); color: #002a1a;';
    if (type.includes('snack'))     return 'background: rgba(251, 146, 60, 0.9); color: #1a0e00;';
    return 'background: rgba(255,255,255,0.9); color: #111;';
}

function createRecipeCard(recipe) {
    const div = document.createElement('div');
    div.className = 'ui-card';
    
    // Strict mapping to custom generated food assets
    let bgImg;
    const name = recipe.name.toLowerCase();
    
    // Original recipes
    if (name.includes('masala dosa')) bgImg = `url('thumb_dosa.png')`;
    else if (name.includes('egg bhurji')) bgImg = `url('thumb_bhurji.png')`;
    else if (name.includes('smoothie')) bgImg = `url('thumb_smoothie.png')`;
    else if (name.includes('biryani')) bgImg = `url('thumb_biryani.png')`;
    else if (name.includes('chole')) bgImg = `url('thumb_chole.png')`;
    else if (name.includes('fried rice')) bgImg = `url('thumb_friedrice.png')`;
    else if (name.includes('paneer') && !name.includes('wrap') && !name.includes('palak')) bgImg = `url('thumb_curry.png')`;
    else if (name.includes('butter chicken')) bgImg = `url('thumb_curry.png')`;
    else if (name.includes('fruit salad')) bgImg = `url('thumb_fruitsalad.png')`;

    // New Breakfasts
    else if (name.includes('poha')) bgImg = `url('thumb_poha.png?v=2')`;
    else if (name.includes('parfait')) bgImg = `url('thumb_parfait.png?v=2')`;
    else if (name.includes('omelette')) bgImg = `url('thumb_omelette.png?v=2')`;
    else if (name.includes('tofu scramble')) bgImg = `url('thumb_tofuscramble.png?v=2')`;
    else if (name.includes('oatmeal')) bgImg = `url('thumb_oatmeal.png?v=2')`;

    // New Lunches
    else if (name.includes('chicken salad')) bgImg = `url('thumb_chickensalad.png?v=2')`;
    else if (name.includes('lentil soup')) bgImg = `url('thumb_lentilsoup.png?v=2')`;
    else if (name.includes('paneer tikka wrap')) bgImg = `url('thumb_paneerwrap.png?v=2')`;
    else if (name.includes('tuna sandwich')) bgImg = `url('thumb_tunasandwich.png?v=2')`;
    else if (name.includes('quinoa chickpea')) bgImg = `url('thumb_quinoasalad.png?v=2')`;

    // New Dinners
    else if (name.includes('salmon')) bgImg = `url('thumb_salmon.png?v=2')`;
    else if (name.includes('stir fry')) bgImg = `url('thumb_stirfry.png?v=2')`;
    else if (name.includes('mutton curry')) bgImg = `url('thumb_muttoncurry.png?v=2')`;
    else if (name.includes('palak paneer')) bgImg = `url('thumb_palakpaneer.png?v=2')`;
    else if (name.includes('bolognese')) bgImg = `url('thumb_bolognese.png?v=2')`;

    // New Snacks
    else if (name.includes('hummus')) bgImg = `url('thumb_hummus.png?v=2')`;

    else {
        // Broad Fallback for dynamic elements
        const type = recipe.mealType.toLowerCase();
        if (type.includes('breakfast')) bgImg = `url('thumb_avo.png')`;
        else if (type.includes('lunch')) bgImg = `url('thumb_quinoa.png')`;
        else bgImg = `url('thumb_pasta.png')`;
    }
    
    const isFav = isFavorite(recipe.name);
    div.innerHTML = `
        <div class="ui-card-img" style="background-image: ${bgImg}">
            <button class="fav-heart ${isFav ? 'liked' : ''}" onclick="event.stopPropagation(); toggleFavorite(this, ${JSON.stringify(JSON.stringify(recipe))})">${isFav ? '❤️' : '🤍'}</button>
            <span class="ui-card-badge" style="${getBadgeStyle(recipe.mealType)}">${recipe.mealType}</span>
        </div>
        <div class="ui-card-content">
            <h3 class="ui-card-title">${recipe.name}</h3>
            <p class="ui-card-desc">${recipe.cuisine} • ${recipe.category}</p>
            <div class="ui-card-meta">
                <span class="meta-item">🔥 ${recipe.calories} kcal</span>
                <span class="meta-item">⏱️ ${recipe.prepTimeMinutes}m</span>
            </div>
        </div>
    `;
    
    div.addEventListener('click', () => showRecipeDetail(recipe));
    return div;
}

function showRecipeDetail(recipe) {
    const modal = document.getElementById('recipeModal');
    const content = document.getElementById('recipeDetailContent');
    
    // Glassmorphism detail view
    content.innerHTML = `
        <h2 style="font-size:2rem; margin-bottom:10px;" class="glow-text">${recipe.name}</h2>
        <p style="color:var(--text-muted); margin-bottom:24px;">${recipe.cuisine} • ${recipe.category} • ${recipe.mealType}</p>
        
        <div style="display:flex; gap:16px; margin-bottom:32px;">
            <div style="background:rgba(255,255,255,0.05); padding:16px; border-radius:12px; flex:1; text-align:center;">
                <div style="font-size:1.5rem; color:#fff; font-weight:700;">${recipe.calories}</div>
                <div style="font-size:0.8rem; color:var(--text-muted)">Calories</div>
            </div>
            <div style="background:rgba(255,255,255,0.05); padding:16px; border-radius:12px; flex:1; text-align:center;">
                <div style="font-size:1.5rem; color:#fff; font-weight:700;">${recipe.prepTimeMinutes}m</div>
                <div style="font-size:0.8rem; color:var(--text-muted)">Prep Time</div>
            </div>
        </div>
        
        <h3 style="margin-bottom:16px; color:#fff;">Ingredients</h3>
        <ul style="list-style:none; padding:0;">
            ${recipe.ingredients.map(ing => `<li style="padding:10px 0; border-bottom:1px solid rgba(255,255,255,0.05); color:#d0d0d0;">• ${ing}</li>`).join('')}
        </ul>
    `;
    
    modal.classList.add('active');
}

// ==========================================
//  PLANS
// ==========================================
async function generateAndShowDailyPlan() {
    try {
        const res = await fetch(`${API_BASE}/api/dailyPlan`, {
            headers: {'Authorization': `Bearer ${currentToken}`}
        });
        const plan = await res.json();
        
        document.getElementById('dashCalories').innerText = Number(plan.totalCalories).toLocaleString();
        document.getElementById('dashMeals').innerText = plan.meals.length;
        
        // Animate calorie ring
        const ring = document.getElementById('calorieRing');
        if (ring) {
            const goal = currentUser ? currentUser.dailyCalorieGoal : 2000;
            const pct = Math.min(plan.totalCalories / goal, 1);
            const circumference = 2 * Math.PI * 85; // r=85
            ring.setAttribute('stroke-dasharray', circumference);
            ring.setAttribute('stroke-dashoffset', circumference - (pct * circumference));
        }
        
        const tl = document.getElementById('dailyTimeline');
        const dashGrid = document.getElementById('dashDailyMeals');
        tl.innerHTML = ''; dashGrid.innerHTML = '';
        
        plan.meals.forEach(m => {
            // Dashboard grid
            dashGrid.appendChild(createRecipeCard(m));
            
            // Timeline view
            tl.innerHTML += `
                <div class="timeline-node glass-card" style="padding:20px;">
                    <div class="timeline-dot">🍽️</div>
                    <h3 style="color:#fff; margin-bottom:4px;">${m.mealType}: ${m.name}</h3>
                    <p style="color:var(--text-muted); font-size:0.9rem;">${m.calories} kcal • ${m.prepTimeMinutes}m</p>
                </div>
            `;
        });
        
        document.getElementById('dailySummary').innerHTML = `
            <div class="glass-card" style="padding:24px; text-align:center; background:var(--primary-grad); color:#fff; border:none;">
                <h3 style="font-weight:700; font-size:1.5rem">Total Calories: ${plan.totalCalories} kcal</h3>
                <p>vs Goal: ${currentUser.dailyCalorieGoal} kcal</p>
            </div>
        `;

        // Generate AI Insights
        generateAIInsights(plan);
        
    } catch (err) { console.error(err); }
}

function generateAIInsights(plan) {
    const list = document.getElementById('aiInsightsList');
    if (!list) return;
    const insights = [];
    const goal = currentUser ? currentUser.dailyCalorieGoal : 2000;
    const total = plan.totalCalories || 0;
    const meals = plan.meals || [];
    const pct = Math.round((total / goal) * 100);

    // Calorie analysis
    if (total < goal * 0.5) {
        insights.push({ dot: 'dot-red', text: `You're only at ${pct}% of your calorie goal. Consider adding more meals to stay energized.` });
    } else if (total < goal * 0.85) {
        insights.push({ dot: 'dot-amber', text: `You've consumed ${pct}% of your daily goal. Add one more meal to hit your target.` });
    } else if (total <= goal * 1.05) {
        insights.push({ dot: 'dot-green', text: `Great job! You're right on track at ${pct}% of your calorie goal. 🎯` });
    } else {
        insights.push({ dot: 'dot-red', text: `You're ${pct - 100}% over your calorie goal. Consider lighter options tomorrow.` });
    }

    // Meal count
    if (meals.length < 3) {
        insights.push({ dot: 'dot-amber', text: `Only ${meals.length} meal(s) planned. Aim for at least 3 meals for balanced nutrition.` });
    } else if (meals.length >= 4) {
        insights.push({ dot: 'dot-green', text: `${meals.length} meals planned — well-distributed eating schedule! ✅` });
    }

    // Meal type coverage
    const types = meals.map(m => (m.mealType || '').toLowerCase());
    if (!types.includes('breakfast')) {
        insights.push({ dot: 'dot-blue', text: `No breakfast planned. Starting your day with a meal boosts metabolism.` });
    }
    if (!types.includes('snack') && total < goal) {
        insights.push({ dot: 'dot-purple', text: `Try adding a healthy snack to bridge the calorie gap.` });
    }

    // High calorie single meal warning
    const heaviest = meals.reduce((max, m) => m.calories > (max?.calories || 0) ? m : max, null);
    if (heaviest && heaviest.calories > goal * 0.4) {
        insights.push({ dot: 'dot-amber', text: `"${heaviest.name}" alone is ${Math.round(heaviest.calories / goal * 100)}% of your daily goal. Balance with lighter meals.` });
    }

    if (insights.length === 0) {
        insights.push({ dot: 'dot-green', text: 'Your meal plan looks balanced. Keep it up!' });
    }

    list.innerHTML = insights.map(i => `
        <li class="ai-insight-item"><span class="insight-dot ${i.dot}"></span>${i.text}</li>
    `).join('');
}

async function generateWeeklyPlan() {
    try {
        const res = await fetch(`${API_BASE}/api/weeklyPlan`, {
            headers: {'Authorization': `Bearer ${currentToken}`}
        });
        const weekly = await res.json();
        
        const grid = document.getElementById('weeklyGrid');
        grid.innerHTML = '';
        
        weekly.forEach(day => {
            const html = `
                <div class="day-row glass-card">
                    <div class="day-header">
                        <span>${day.date}</span>
                        <span style="font-size:1rem; color:var(--text-muted); background:rgba(0,0,0,0.3); padding:4px 12px; border-radius:20px;">${day.totalCalories} kcal</span>
                    </div>
                    <div class="day-meals">
                        ${day.meals.map(m => `
                            <div style="background:rgba(255,255,255,0.03); padding:16px; border-radius:12px; border:1px solid rgba(255,255,255,0.05); transition:transform 0.2s; cursor:pointer;" onclick="showRecipeDetail(${JSON.stringify(m).replace(/"/g, '&quot;')})">
                                <h4 style="color:#fff; font-size:1rem; margin-bottom:4px;">${m.mealType}</h4>
                                <p style="color:var(--text-muted); font-size:0.85rem">${m.name}<br/>${m.calories} kcal</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            grid.innerHTML += html;
        });
    } catch (err) { console.error(err); }
}

// ==========================================
//  ASK AI — Smart Recipe Matching
// ==========================================
let lastAIQuery = '';

async function askAI() {
    const input = document.getElementById('aiInput');
    const query = input.value.trim() || lastAIQuery;
    if (!query) return;
    lastAIQuery = query;

    const wrap = document.getElementById('aiResultsWrap');
    const grid = document.getElementById('aiResultsGrid');
    const loading = document.getElementById('aiLoading');

    wrap.style.display = 'block';
    grid.innerHTML = '';
    loading.style.display = 'flex';

    await new Promise(r => setTimeout(r, 1200));

    try {
        const res = await fetch(`${API_BASE}/api/recipes`, {
            headers: { 'Authorization': `Bearer ${currentToken}` }
        });
        const recipes = await res.json();
        const q = query.toLowerCase();

        const scored = recipes.map(r => {
            let score = 0;
            const tags = [];
            const name = r.name.toLowerCase();
            const type = (r.mealType || '').toLowerCase();
            const diet = (r.dietType || r.type || '').toLowerCase();

            if (q.includes('veg') && (diet.includes('vegetarian') || diet.includes('vegan'))) { score += 3; tags.push({ text: 'Vegetarian', cls: 'ai-tag-green' }); }
            if (q.includes('vegan') && diet.includes('vegan')) { score += 4; tags.push({ text: 'Vegan', cls: 'ai-tag-green' }); }
            if (q.includes('non-veg') && diet.includes('non')) { score += 3; tags.push({ text: 'Non-Veg', cls: 'ai-tag-amber' }); }
            if (q.includes('breakfast') && type.includes('breakfast')) score += 3;
            if (q.includes('lunch') && type.includes('lunch')) score += 3;
            if (q.includes('dinner') && type.includes('dinner')) score += 3;
            if (q.includes('snack') && type.includes('snack')) score += 3;

            const calMatch = q.match(/under\s*(\d+)/);
            if (calMatch && r.calories <= parseInt(calMatch[1])) { score += 3; tags.push({ text: 'Low Cal', cls: 'ai-tag-blue' }); }
            if (q.includes('low calorie') && r.calories <= 350) { score += 3; tags.push({ text: 'Low Cal', cls: 'ai-tag-blue' }); }
            if (q.includes('high protein')) { score += 2; tags.push({ text: 'High Protein', cls: 'ai-tag-purple' }); }
            if (q.includes('quick') && r.prepTimeMinutes <= 15) { score += 2; tags.push({ text: 'Quick', cls: 'ai-tag-amber' }); }

            const words = q.split(/\s+/).filter(w => w.length > 2);
            words.forEach(w => {
                if (name.includes(w)) score += 2;
                if ((r.cuisine || '').toLowerCase().includes(w)) score += 1;
            });

            if (type) tags.push({ text: type.charAt(0).toUpperCase() + type.slice(1), cls: 'ai-tag-blue' });
            if (score === 0) score = Math.random();

            return { ...r, score, tags };
        });

        scored.sort((a, b) => b.score - a.score);
        const results = scored.slice(0, 4);
        loading.style.display = 'none';

        if (results.length === 0) {
            grid.innerHTML = '<p style="color:var(--text-muted); padding:20px;">No matching recipes found.</p>';
            return;
        }

        results.forEach((r, i) => {
            const uniqueTags = [...new Map(r.tags.map(t => [t.text, t])).values()];
            const card = document.createElement('div');
            card.className = 'ai-suggestion';
            card.innerHTML = `
                <div class="ai-suggestion-name">${r.name}</div>
                <div class="ai-suggestion-cal">🔥 ${r.calories} kcal  •  ⏱ ${r.prepTimeMinutes}m</div>
                <div class="ai-suggestion-tags">
                    ${uniqueTags.map(t => `<span class="ai-tag ${t.cls}">${t.text}</span>`).join('')}
                </div>
            `;
            card.onclick = () => showRecipeDetail(r);
            grid.appendChild(card);
        });
    } catch (err) {
        loading.style.display = 'none';
        grid.innerHTML = '<p style="color:#ef4444; padding:20px;">Error fetching recipes.</p>';
        console.error(err);
    }
}


//  CALORIE CALCULATOR (Mifflin-St Jeor)
// ==========================================
let lastCalcResult = 0;

function calculateCalories(e) {
    e.preventDefault();
    const age = parseInt(document.getElementById('calcAge').value);
    const gender = document.getElementById('calcGender').value;
    const weight = parseFloat(document.getElementById('calcWeight').value);
    const height = parseFloat(document.getElementById('calcHeight').value);
    const activity = parseFloat(document.getElementById('calcActivity').value);

    // Mifflin-St Jeor Equation
    let bmr;
    if (gender === 'male') {
        bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
        bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }
    const tdee = Math.round(bmr * activity);
    lastCalcResult = tdee;

    // Show result card
    document.getElementById('calcResultValue').innerText = tdee.toLocaleString();
    document.getElementById('calcResultCard').style.display = 'flex';

    // Macro breakdown (approximate)
    const protein = Math.round(tdee * 0.30 / 4); // 30% protein, 4 cal/g
    const carbs = Math.round(tdee * 0.45 / 4);   // 45% carbs, 4 cal/g
    const fat = Math.round(tdee * 0.25 / 9);     // 25% fat, 9 cal/g

    document.getElementById('calcBreakdown').innerHTML = `
        <div class="calc-breakdown-item">
            <span class="calc-breakdown-label">Protein</span>
            <div class="calc-breakdown-bar"><div class="calc-breakdown-fill" style="width:${30}%; background: linear-gradient(90deg, #0d9488, #5eead4);"></div></div>
            <span class="calc-breakdown-val">${protein}g</span>
        </div>
        <div class="calc-breakdown-item">
            <span class="calc-breakdown-label">Carbs</span>
            <div class="calc-breakdown-bar"><div class="calc-breakdown-fill" style="width:${45}%; background: linear-gradient(90deg, #06b6d4, #22d3ee);"></div></div>
            <span class="calc-breakdown-val">${carbs}g</span>
        </div>
        <div class="calc-breakdown-item">
            <span class="calc-breakdown-label">Fat</span>
            <div class="calc-breakdown-bar"><div class="calc-breakdown-fill" style="width:${25}%; background: linear-gradient(90deg, #f59e0b, #fbbf24);"></div></div>
            <span class="calc-breakdown-val">${fat}g</span>
        </div>
    `;
}

async function applyCaloriesToDashboard() {
    if (!lastCalcResult || !currentToken) return;
    try {
        await fetch(`${API_BASE}/api/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ calorieGoal: lastCalcResult })
        });
        // Refresh profile & dashboard
        await fetchProfile();
        // Provide feedback
        const btn = document.getElementById('applyCaloriesBtn');
        btn.innerText = '✅ Applied!';
        btn.style.opacity = '0.7';
        setTimeout(() => {
            btn.innerText = '✨ Apply to Dashboard';
            btn.style.opacity = '1';
        }, 2000);
    } catch (err) { console.error(err); }
}

// ==========================================
//  FAVORITES SYSTEM (localStorage)
// ==========================================
function getFavorites() {
    try { return JSON.parse(localStorage.getItem('mealcraft_favorites') || '[]'); }
    catch { return []; }
}

function saveFavorites(favs) {
    localStorage.setItem('mealcraft_favorites', JSON.stringify(favs));
}

function isFavorite(name) {
    return getFavorites().some(f => f.name === name);
}

function toggleFavorite(btn, recipeJson) {
    const recipe = JSON.parse(recipeJson);
    let favs = getFavorites();
    const idx = favs.findIndex(f => f.name === recipe.name);

    if (idx >= 0) {
        favs.splice(idx, 1);
        btn.classList.remove('liked');
        btn.innerText = '🤍';
        showToast('Removed from favorites');
    } else {
        favs.push(recipe);
        btn.classList.add('liked');
        btn.innerText = '❤️';
        showToast('❤️ Saved to favorites!');
    }
    saveFavorites(favs);
}

function renderFavorites() {
    const grid = document.getElementById('favGrid');
    const empty = document.getElementById('favEmpty');
    if (!grid) return;
    const favs = getFavorites();
    grid.innerHTML = '';

    if (favs.length === 0) {
        empty.style.display = 'block';
        return;
    }
    empty.style.display = 'none';
    favs.forEach(r => grid.appendChild(createRecipeCard(r)));
}

// ==========================================
//  TOAST NOTIFICATIONS
// ==========================================
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}
// ==========================================
//  GOAL MODE MANAGEMENT
// ==========================================
function setGoalMode(mode) {
    currentGoalMode = mode;
    
    // Update pills UI
    document.querySelectorAll('.goal-pill[data-goal]').forEach(p => p.classList.remove('active'));
    document.querySelector(`.goal-pill[data-goal="${mode}"]`).classList.add('active');
    
    // Adjust logic
    let adj = 0;
    let icon = '⚖️';
    let label = 'Maintenance';
    
    if (mode === 'loss') {
        adj = -500;
        icon = '🔥';
        label = 'Weight Loss';
    } else if (mode === 'gain') {
        adj = 500;
        icon = '💪';
        label = 'Muscle Gain';
    }
    
    // Update temporary state
    currentUser.dailyCalorieGoal = baseCalorieGoal + adj;
    
    // Update status bar
    document.getElementById('goalStatus').innerHTML = `${icon} You are currently in <strong>${label}</strong> mode`;
    
    // Refresh dashboard visuals
    updateUI();
    generateAndShowDailyPlan();
    showToast(`🎯 Goal set to ${label}`);
}

// ==========================================
//  DIET MODE MANAGEMENT
// ==========================================
async function setDietMode(mode) {
    currentUser.dietPreference = mode;
    
    // Update pills UI
    document.querySelectorAll('.goal-pill[data-diet-mode]').forEach(p => p.classList.remove('active'));
    document.querySelector(`.goal-pill[data-diet-mode="${mode}"]`).classList.add('active');
    
    // Adjust logic
    let icon = '🥬';
    let label = 'Vegetarian';
    if (mode === 'non-vegetarian') { icon = '🍗'; label = 'Non-Veg'; }
    else if (mode === 'vegan') { icon = '🌱'; label = 'Vegan'; }
    
    // Update status bar
    const status = document.getElementById('dietModeStatus');
    if (status) status.innerHTML = `${icon} Currently planning <strong>${label}</strong> meals`;
    
    try {
        // Update backend profile
        await fetch(`${API_BASE}/api/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify({ diet: mode })
        });
        
        // Refresh everything based on new diet
        fetchAllData();
        showToast(`🥗 Diet set to ${label}`);
    } catch (err) {
        console.error(err);
        showToast(`❌ Failed to update diet`);
    }
}

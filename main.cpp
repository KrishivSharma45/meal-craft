#include <iostream>
#include <fstream>
#include <sstream>
#include "httplib.h"
#include "json.hpp"
#include "MealPlanner.h"
#include "VegetarianRecipe.h"
#include "NonVegetarianRecipe.h"
#include "VeganRecipe.h"
#include "AuthSystem.h"

using namespace std;
using json = nlohmann::json;

// Global Instances
MealPlanner planner;
AuthSystem auth;

// ======================================================
//  Load Sample Database
// ======================================================
void loadSampleRecipes() {
    // Original Sample Recipes
    planner.addRecipe(new VegetarianRecipe("Masala Dosa", {"Rice batter", "Potato", "Onion"}, 250, 30, "South Indian", BREAKFAST, false));
    planner.addRecipe(new NonVegetarianRecipe("Egg Bhurji", {"Eggs", "Onion", "Tomato"}, 220, 10, "Indian", BREAKFAST, "Egg"));
    planner.addRecipe(new VeganRecipe("Smoothie Bowl", {"Banana", "Almond milk", "Chia seeds"}, 280, 10, "Continental", BREAKFAST, true));
    planner.addRecipe(new NonVegetarianRecipe("Chicken Biryani", {"Chicken", "Rice", "Yogurt"}, 550, 60, "Hyderabadi", LUNCH, "Chicken"));
    planner.addRecipe(new VegetarianRecipe("Paneer Butter Masala + Roti", {"Paneer", "Tomato", "Wheat flour"}, 500, 35, "North Indian", DINNER, false));
    planner.addRecipe(new VeganRecipe("Fruit Salad", {"Apple", "Banana", "Orange"}, 120, 10, "Healthy", SNACK, true));
    planner.addRecipe(new NonVegetarianRecipe("Butter Chicken + Naan", {"Chicken", "Tomato", "Butter", "Wheat flour"}, 620, 45, "North Indian", DINNER, "Chicken"));
    planner.addRecipe(new VegetarianRecipe("Chole Bhature", {"Chickpeas", "Flour", "Yogurt"}, 520, 45, "North Indian", LUNCH, false));
    planner.addRecipe(new VeganRecipe("Vegetable Fried Rice", {"Rice", "Mixed veggies", "Soy sauce"}, 380, 20, "Chinese", LUNCH, false));

    // 5 New Breakfasts
    planner.addRecipe(new VegetarianRecipe("Poha", {"Flattened rice", "Peanuts", "Onion", "Turmeric"}, 300, 15, "Indian", BREAKFAST, false));
    planner.addRecipe(new VegetarianRecipe("Greek Yogurt Parfait", {"Greek yogurt", "Berries", "Granola"}, 250, 5, "Healthy", BREAKFAST, false));
    planner.addRecipe(new NonVegetarianRecipe("Spinach Mushroom Omelette", {"Eggs", "Spinach", "Mushroom"}, 280, 10, "Continental", BREAKFAST, "Egg"));
    planner.addRecipe(new VeganRecipe("Tofu Scramble", {"Tofu", "Bell peppers", "Onion", "Turmeric"}, 220, 15, "Vegan", BREAKFAST, false));
    planner.addRecipe(new VeganRecipe("Oatmeal with Berries", {"Oats", "Mixed berries", "Chia seeds"}, 250, 10, "Healthy", BREAKFAST, false));

    // 5 New Lunches
    planner.addRecipe(new NonVegetarianRecipe("Grilled Chicken Salad", {"Chicken breast", "Lettuce", "Tomatoes", "Cucumber"}, 350, 20, "Continental", LUNCH, "Chicken"));
    planner.addRecipe(new VeganRecipe("Lentil Soup", {"Lentils", "Carrots", "Celery", "Onion"}, 320, 40, "Healthy", LUNCH, false));
    planner.addRecipe(new VegetarianRecipe("Paneer Tikka Wrap", {"Paneer", "Whole wheat wrap", "Yogurt", "Spices"}, 450, 25, "Indian", LUNCH, false));
    planner.addRecipe(new NonVegetarianRecipe("Tuna Sandwich", {"Tuna", "Whole wheat bread", "Lettuce", "Mayo"}, 380, 10, "Continental", LUNCH, "Fish"));
    planner.addRecipe(new VeganRecipe("Quinoa Chickpea Salad", {"Quinoa", "Chickpeas", "Cucumber", "Lemon"}, 340, 15, "Vegan", LUNCH, false));

    // 5 New Dinners
    planner.addRecipe(new NonVegetarianRecipe("Baked Salmon", {"Salmon fillet", "Asparagus", "Lemon", "Olive oil"}, 450, 25, "Continental", DINNER, "Fish"));
    planner.addRecipe(new VeganRecipe("Vegetable Stir Fry", {"Broccoli", "Bell peppers", "Snow peas", "Soy sauce"}, 300, 15, "Asian", DINNER, false));
    planner.addRecipe(new NonVegetarianRecipe("Mutton Curry with Rice", {"Mutton", "Rice", "Spices", "Tomato"}, 600, 60, "Indian", DINNER, "Mutton"));
    planner.addRecipe(new VegetarianRecipe("Palak Paneer", {"Paneer", "Spinach", "Cream", "Spices"}, 480, 35, "Indian", DINNER, false));
    planner.addRecipe(new NonVegetarianRecipe("Spaghetti Bolognese", {"Spaghetti", "Ground beef", "Tomato sauce", "Onion"}, 550, 45, "Italian", DINNER, "Beef"));

    // 1 New Snack (Original 4 were removed due to missing images)
    planner.addRecipe(new VeganRecipe("Hummus and Veggies", {"Chickpeas", "Tahini", "Carrots", "Cucumber"}, 180, 10, "Healthy", SNACK, false));
}

int main() {
    // Load Recipe OOP Data
    loadSampleRecipes();

    httplib::Server svr;

    // CORS Headers
    auto set_cors = [](httplib::Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Access-Control-Allow-Methods", "POST, GET, PUT, OPTIONS");
        res.set_header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    };

    svr.Options(R"(.*)", [&](const httplib::Request&, httplib::Response& res) {
        set_cors(res);
        res.status = 200;
    });

    // -------- AUTH ROUTES --------
    svr.Post("/api/signup", [&](const httplib::Request& req, httplib::Response& res) {
        set_cors(res);
        auto body = json::parse(req.body);
        string email = body["email"];
        string name = body["name"];
        int age = body.contains("age") ? body["age"].get<int>() : 25;
        double height = body.contains("height") ? body["height"].get<double>() : 0;
        double weight = body.contains("weight") ? body["weight"].get<double>() : 0;
        int calorieGoal = body.contains("calorieGoal") ? body["calorieGoal"].get<int>() : 2000;
        string goal = body.contains("personalGoal") ? body["personalGoal"].get<string>() : "maintain";
        
        DietType diet = VEGETARIAN;
        if (body.contains("diet")) {
            string d = body["diet"];
            if (d == "vegan") diet = VEGAN;
            else if (d == "non-vegetarian" || d == "non-veg") diet = NON_VEGETARIAN;
        }

        vector<string> allergies;
        User newUser(name, age, diet, allergies, calorieGoal, height, weight, goal);
        
        if (auth.registerUser(newUser)) {
            auth.login(name); // Auto login
            planner.setUser(newUser);
            res.set_content(R"({"message": "Signup successful", "user": {"name":")" + name + R"("}})", "application/json");
        } else {
            res.status = 409;
            res.set_content(R"({"error": "User already exists"})", "application/json");
        }
    });

    svr.Post("/api/login", [&](const httplib::Request& req, httplib::Response& res) {
        set_cors(res);
        auto body = json::parse(req.body);
        string email = body["email"]; // Using email as name mock
        string tryName = body["name"].is_null() ? email : body["name"].get<string>();
        if (auth.login(email) || auth.login(tryName)) {
            planner.setUser(*auth.getCurrentUser());
            res.set_content(R"({"message": "Login successful", "user": {"name":")" + auth.getCurrentUser()->getName() + R"("}})", "application/json");
        } else {
            res.status = 401;
            res.set_content(R"({"error": "User not found"})", "application/json");
        }
    });

    // -------- PROFILE ROUTES --------
    svr.Get("/api/profile", [&](const httplib::Request& req, httplib::Response& res) {
        set_cors(res);
        if (auth.getCurrentUser()) {
            res.set_content(auth.getCurrentUser()->toJson().dump(), "application/json");
        } else {
            res.status = 401;
        }
    });

    svr.Put("/api/profile", [&](const httplib::Request& req, httplib::Response& res) {
        set_cors(res);
        if (auth.getCurrentUser()) {
            auto body = json::parse(req.body);
            User updated = *auth.getCurrentUser();
            if (body.contains("age")) updated.setAge(body["age"].get<int>());
            if (body.contains("calorieGoal")) updated.setDailyCalorieGoal(body["calorieGoal"].get<int>());
            if (body.contains("height")) updated.setHeight(body["height"].get<double>());
            if (body.contains("weight")) updated.setWeight(body["weight"].get<double>());
            if (body.contains("personalGoal")) updated.setPersonalGoal(body["personalGoal"].get<string>());
            if (body.contains("diet")) {
                string d = body["diet"];
                if (d == "vegan") updated.setDietPreference(VEGAN);
                else if (d == "non-vegetarian" || d == "non-veg") updated.setDietPreference(NON_VEGETARIAN);
                else updated.setDietPreference(VEGETARIAN);
            }
            if (body.contains("allergies")) {
                updated.clearAllergies();
                updated.addAllergy(body["allergies"]); 
            }
            auth.updateUser(updated);
            planner.setUser(updated);
            res.set_content(R"({"message": "Profile updated!"})", "application/json");
        } else {
            res.status = 401;
        }
    });

    // -------- RECIPE ROUTES --------
    svr.Get("/api/recipes", [&](const httplib::Request& req, httplib::Response& res) {
        set_cors(res);
        res.set_content(planner.getAllRecipesJson().dump(), "application/json");
    });

    svr.Get("/api/recommendations", [&](const httplib::Request& req, httplib::Response& res) {
        set_cors(res);
        if (auth.getCurrentUser()) {
            res.set_content(planner.getRecommendationsJson().dump(), "application/json");
        } else {
            res.status = 401;
        }
    });

    svr.Get("/api/dailyPlan", [&](const httplib::Request& req, httplib::Response& res) {
        set_cors(res);
        if (auth.getCurrentUser()) {
            res.set_content(planner.getDailyPlanJson().dump(), "application/json");
        } else {
            res.status = 401;
        }
    });

    svr.Get("/api/weeklyPlan", [&](const httplib::Request& req, httplib::Response& res) {
        set_cors(res);
        if (auth.getCurrentUser()) {
            res.set_content(planner.getWeeklyPlanJson().dump(), "application/json");
        } else {
            res.status = 401;
        }
    });

    // Mount Static Files
    svr.set_mount_point("/", "./");

    cout << "========================================" << endl;
    cout << "  MealCraft C++ Server Running!         " << endl;
    cout << "  Serving static files and API on:      " << endl;
    cout << "  http://localhost:8080                 " << endl;
    cout << "========================================" << endl;

    svr.listen("0.0.0.0", 8080);
    return 0;
}

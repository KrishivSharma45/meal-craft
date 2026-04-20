#include "MealPlanner.h"

MealPlanner::MealPlanner() { srand(static_cast<unsigned>(time(0))); }

MealPlanner::~MealPlanner() {
    for (auto* r : recipeDatabase) delete r;
}

Recipe* MealPlanner::pickRandom(const vector<Recipe*>& recipes) const {
    if (recipes.empty()) return nullptr;
    return recipes[rand() % recipes.size()];
}

void MealPlanner::setUser(const User& user) { currentUser = user; }
User& MealPlanner::getUser() { return currentUser; }
const vector<Recipe*>& MealPlanner::getRecipes() const { return recipeDatabase; }

void MealPlanner::addRecipe(Recipe* recipe) { recipeDatabase.push_back(recipe); }

json MealPlanner::getAllRecipesJson() const {
    json arr = json::array();
    for (Recipe* r : recipeDatabase) {
        arr.push_back(r->toJson());
    }
    return arr;
}

json MealPlanner::getRecommendationsJson() const {
    vector<Recipe*> recs = engine.recommend(recipeDatabase, currentUser);
    json arr = json::array();
    for (Recipe* r : recs) {
        arr.push_back(r->toJson());
    }
    return arr;
}

json MealPlanner::getDailyPlanJson() const {
    MealPlan daily("Today");
    MealType meals[] = {BREAKFAST, LUNCH, DINNER, SNACK};
    for (int i = 0; i < 4; i++) {
        vector<Recipe*> options = engine.recommendByMeal(recipeDatabase, currentUser, meals[i]);
        if (!options.empty()) {
            daily.addMeal(options[rand() % options.size()]);
        }
    }
    return daily.toJson();
}

json MealPlanner::getWeeklyPlanJson() const {
    string days[] = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"};
    json weeklyArr = json::array();
    
    for (int d = 0; d < 7; d++) {
        MealPlan plan(days[d]);
        MealType meals[] = {BREAKFAST, LUNCH, DINNER};
        for (int m = 0; m < 3; m++) {
            vector<Recipe*> options = engine.recommendByMeal(recipeDatabase, currentUser, meals[m]);
            if (!options.empty()) {
                plan.addMeal(options[rand() % options.size()]);
            }
        }
        weeklyArr.push_back(plan.toJson());
    }
    return weeklyArr;
}

json MealPlanner::searchByCuisineJson(const string& cuisine) const {
    vector<Recipe*> results = engine.searchByCuisine(recipeDatabase, cuisine);
    json arr = json::array();
    for (Recipe* r : results) {
        arr.push_back(r->toJson());
    }
    return arr;
}

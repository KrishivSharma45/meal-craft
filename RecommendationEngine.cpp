#include "RecommendationEngine.h"

bool RecommendationEngine::matchesDiet(const Recipe* recipe, DietType diet) const {
    if (diet == VEGAN) return recipe->getCategory() == "Vegan";
    if (diet == VEGETARIAN) return recipe->getCategory() == "Vegetarian"
                                || recipe->getCategory() == "Vegan";
    return true; // NON_VEGETARIAN can eat everything
}

vector<Recipe*> RecommendationEngine::recommend(const vector<Recipe*>& allRecipes,
                                                  const User& user) const {
    vector<Recipe*> results;
    for (auto* recipe : allRecipes) {
        if (!matchesDiet(recipe, user.getDietPreference())) continue;
        if (user.isAllergicTo(recipe)) continue;

        int perMealBudget = user.getDailyCalorieGoal() / 3;
        if (recipe->getCalories() > perMealBudget + 200) continue;

        results.push_back(recipe);
    }
    return results;
}

vector<Recipe*> RecommendationEngine::recommendByMeal(const vector<Recipe*>& allRecipes,
                                                       const User& user, MealType meal) const {
    vector<Recipe*> filtered = recommend(allRecipes, user);
    vector<Recipe*> results;
    for (auto* recipe : filtered) {
        if (recipe->getMealType() == meal) results.push_back(recipe);
    }
    return results;
}

vector<Recipe*> RecommendationEngine::searchByCuisine(const vector<Recipe*>& allRecipes,
                                                       const string& cuisine) const {
    vector<Recipe*> results;
    string searchLower = cuisine;
    transform(searchLower.begin(), searchLower.end(), searchLower.begin(), ::tolower);
    for (auto* recipe : allRecipes) {
        string cuisineLower = recipe->getCuisine();
        transform(cuisineLower.begin(), cuisineLower.end(), cuisineLower.begin(), ::tolower);
        if (cuisineLower.find(searchLower) != string::npos) {
            results.push_back(recipe);
        }
    }
    return results;
}

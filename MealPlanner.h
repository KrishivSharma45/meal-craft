#ifndef MEALPLANNER_H
#define MEALPLANNER_H

#include "Recipe.h"
#include "User.h"
#include "RecommendationEngine.h"
#include "RecommendationEngine.h"
#include "MealPlan.h"
#include "json.hpp"
#include <cstdlib>
#include <ctime>

using json = nlohmann::json;

// ======================================================
//  MEAL PLANNER (Composition - Uses Engine & User)
// ======================================================
class MealPlanner {
private:
    vector<Recipe*> recipeDatabase;
    User currentUser;
    RecommendationEngine engine;

    Recipe* pickRandom(const vector<Recipe*>& recipes) const;

public:
    MealPlanner();
    ~MealPlanner();

    void setUser(const User& user);
    User& getUser();
    const vector<Recipe*>& getRecipes() const;

    void addRecipe(Recipe* recipe);
    json getAllRecipesJson() const;
    json getRecommendationsJson() const;
    json getDailyPlanJson() const;
    json getWeeklyPlanJson() const;
    json searchByCuisineJson(const string& cuisine) const;
};

#endif

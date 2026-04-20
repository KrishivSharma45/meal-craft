#ifndef RECOMMENDATIONENGINE_H
#define RECOMMENDATIONENGINE_H

#include "Recipe.h"
#include "User.h"

// ======================================================
//  RECOMMENDATION ENGINE (Filtering & Search Logic)
// ======================================================
class RecommendationEngine {
private:
    bool matchesDiet(const Recipe* recipe, DietType diet) const;

public:
    vector<Recipe*> recommend(const vector<Recipe*>& allRecipes, const User& user) const;
    vector<Recipe*> recommendByMeal(const vector<Recipe*>& allRecipes,
                                     const User& user, MealType meal) const;
    vector<Recipe*> searchByCuisine(const vector<Recipe*>& allRecipes,
                                     const string& cuisine) const;
};

#endif

#ifndef MEALPLAN_H
#define MEALPLAN_H

#include <vector>
#include <string>
#include "Recipe.h"
#include "json.hpp"

using json = nlohmann::json;

class MealPlan {
private:
    std::string date;
    std::vector<Recipe*> meals;
    int totalCalories;

    void recalculateCalories();

public:
    MealPlan(std::string d);
    ~MealPlan();

    void addMeal(Recipe* recipe);
    const std::vector<Recipe*>& getMeals() const;
    int getTotalCalories() const;
    std::string getDate() const;

    json toJson() const;
};

#endif

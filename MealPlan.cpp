#include "MealPlan.h"

void MealPlan::recalculateCalories() {
    totalCalories = 0;
    for (Recipe* r : meals) {
        if (r) {
            totalCalories += r->getCalories();
        }
    }
}

MealPlan::MealPlan(std::string d) : date(d), totalCalories(0) {}

MealPlan::~MealPlan() {
    // We don't delete recipes here because they are owned by the MealPlanner database
}

void MealPlan::addMeal(Recipe* recipe) {
    if (recipe) {
        meals.push_back(recipe);
        recalculateCalories();
    }
}

const std::vector<Recipe*>& MealPlan::getMeals() const {
    return meals;
}

int MealPlan::getTotalCalories() const {
    return totalCalories;
}

std::string MealPlan::getDate() const {
    return date;
}

json MealPlan::toJson() const {
    json j;
    j["date"] = date;
    j["totalCalories"] = totalCalories;
    json arr = json::array();
    for (Recipe* r : meals) {
        if (r) {
            arr.push_back(r->toJson());
        }
    }
    j["meals"] = arr;
    return j;
}

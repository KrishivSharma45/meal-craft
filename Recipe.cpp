#include "Recipe.h"

// -------- Enum Helpers --------
string mealTypeToString(MealType m) {
    switch (m) {
        case BREAKFAST: return "Breakfast";
        case LUNCH:     return "Lunch";
        case DINNER:    return "Dinner";
        case SNACK:     return "Snack";
        default:        return "Unknown";
    }
}

string dietTypeToString(DietType d) {
    switch (d) {
        case VEGETARIAN:     return "Vegetarian";
        case NON_VEGETARIAN: return "Non-Vegetarian";
        case VEGAN:          return "Vegan";
        default:             return "Unknown";
    }
}

// -------- Recipe Implementation --------
Recipe::Recipe(string name, vector<string> ingredients, int calories,
               int prepTime, string cuisine, MealType mealType)
    : name(name), ingredients(ingredients), calories(calories),
      prepTimeMinutes(prepTime), cuisine(cuisine), mealType(mealType) {}

Recipe::~Recipe() {}

string Recipe::getName() const { return name; }
int Recipe::getCalories() const { return calories; }
int Recipe::getPrepTime() const { return prepTimeMinutes; }
string Recipe::getCuisine() const { return cuisine; }
MealType Recipe::getMealType() const { return mealType; }
vector<string> Recipe::getIngredients() const { return ingredients; }

bool Recipe::containsIngredient(const string& ingredient) const {
    for (const auto& ing : ingredients) {
        string ingLower = ing, searchLower = ingredient;
        transform(ingLower.begin(), ingLower.end(), ingLower.begin(), ::tolower);
        transform(searchLower.begin(), searchLower.end(), searchLower.begin(), ::tolower);
        if (ingLower.find(searchLower) != string::npos) return true;
    }
    return false;
}

void Recipe::showIngredients() const {
    for (size_t i = 0; i < ingredients.size(); i++) {
        cout << "      " << (i + 1) << ". " << ingredients[i] << endl;
    }
}

#include "VegetarianRecipe.h"

VegetarianRecipe::VegetarianRecipe(string name, vector<string> ingredients, int calories,
                                   int prepTime, string cuisine, MealType mealType,
                                   bool jainFriendly)
    : Recipe(name, ingredients, calories, prepTime, cuisine, mealType),
      isJainFriendly(jainFriendly) {}

string VegetarianRecipe::getCategory() const { return "Vegetarian"; }
bool VegetarianRecipe::getJainFriendly() const { return isJainFriendly; }

void VegetarianRecipe::display() const {
    cout << "  +------------------------------------------+" << endl;
    cout << "  | " << left << setw(40) << name << " |" << endl;
    cout << "  +------------------------------------------+" << endl;
    cout << "    Category  : " << getCategory()
         << (isJainFriendly ? " (Jain-Friendly)" : "") << endl;
    cout << "    Meal      : " << mealTypeToString(mealType) << endl;
    cout << "    Cuisine   : " << cuisine << endl;
    cout << "    Calories  : " << calories << " kcal" << endl;
    cout << "    Prep Time : " << prepTimeMinutes << " minutes" << endl;
    cout << "    Ingredients:" << endl;
    showIngredients();
    cout << endl;
}

json VegetarianRecipe::toJson() const {
    json j;
    j["name"] = name;
    j["calories"] = calories;
    j["prepTimeMinutes"] = prepTimeMinutes;
    j["cuisine"] = cuisine;
    j["mealType"] = mealTypeToString(mealType);
    j["category"] = getCategory();
    j["isJainFriendly"] = isJainFriendly;
    json arr = json::array();
    for(const auto& ing : ingredients) arr.push_back(ing);
    j["ingredients"] = arr;
    return j;
}

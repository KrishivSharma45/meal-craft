#include "VeganRecipe.h"

VeganRecipe::VeganRecipe(string name, vector<string> ingredients, int calories,
                         int prepTime, string cuisine, MealType mealType,
                         bool glutenFree)
    : Recipe(name, ingredients, calories, prepTime, cuisine, mealType),
      isGlutenFree(glutenFree) {}

string VeganRecipe::getCategory() const { return "Vegan"; }
bool VeganRecipe::getGlutenFree() const { return isGlutenFree; }

void VeganRecipe::display() const {
    cout << "  +------------------------------------------+" << endl;
    cout << "  | " << left << setw(40) << name << " |" << endl;
    cout << "  +------------------------------------------+" << endl;
    cout << "    Category  : " << getCategory()
         << (isGlutenFree ? " (Gluten-Free)" : "") << endl;
    cout << "    Meal      : " << mealTypeToString(mealType) << endl;
    cout << "    Cuisine   : " << cuisine << endl;
    cout << "    Calories  : " << calories << " kcal" << endl;
    cout << "    Prep Time : " << prepTimeMinutes << " minutes" << endl;
    cout << "    Ingredients:" << endl;
    showIngredients();
    cout << endl;
}

json VeganRecipe::toJson() const {
    json j;
    j["name"] = name;
    j["calories"] = calories;
    j["prepTimeMinutes"] = prepTimeMinutes;
    j["cuisine"] = cuisine;
    j["mealType"] = mealTypeToString(mealType);
    j["category"] = getCategory();
    j["isGlutenFree"] = isGlutenFree;
    json arr = json::array();
    for(const auto& ing : ingredients) arr.push_back(ing);
    j["ingredients"] = arr;
    return j;
}

#include "NonVegetarianRecipe.h"

NonVegetarianRecipe::NonVegetarianRecipe(string name, vector<string> ingredients, int calories,
                                         int prepTime, string cuisine, MealType mealType,
                                         string proteinSrc)
    : Recipe(name, ingredients, calories, prepTime, cuisine, mealType),
      proteinSource(proteinSrc) {}

string NonVegetarianRecipe::getCategory() const { return "Non-Vegetarian"; }
string NonVegetarianRecipe::getProteinSource() const { return proteinSource; }

void NonVegetarianRecipe::display() const {
    cout << "  +------------------------------------------+" << endl;
    cout << "  | " << left << setw(40) << name << " |" << endl;
    cout << "  +------------------------------------------+" << endl;
    cout << "    Category  : " << getCategory() << endl;
    cout << "    Protein   : " << proteinSource << endl;
    cout << "    Meal      : " << mealTypeToString(mealType) << endl;
    cout << "    Cuisine   : " << cuisine << endl;
    cout << "    Calories  : " << calories << " kcal" << endl;
    cout << "    Prep Time : " << prepTimeMinutes << " minutes" << endl;
    cout << "    Ingredients:" << endl;
    showIngredients();
    cout << endl;
}

json NonVegetarianRecipe::toJson() const {
    json j;
    j["name"] = name;
    j["calories"] = calories;
    j["prepTimeMinutes"] = prepTimeMinutes;
    j["cuisine"] = cuisine;
    j["mealType"] = mealTypeToString(mealType);
    j["category"] = getCategory();
    j["proteinSource"] = proteinSource;
    json arr = json::array();
    for(const auto& ing : ingredients) arr.push_back(ing);
    j["ingredients"] = arr;
    return j;
}

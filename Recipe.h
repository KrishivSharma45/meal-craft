#ifndef RECIPE_H
#define RECIPE_H

#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <iomanip>
#include "json.hpp"

using namespace std;
using json = nlohmann::json;

// -------- Enums for Type Safety --------
enum MealType { BREAKFAST, LUNCH, DINNER, SNACK };
enum DietType { VEGETARIAN, NON_VEGETARIAN, VEGAN };

string mealTypeToString(MealType m);
string dietTypeToString(DietType d);

// ======================================================
//  RECIPE CLASS (Abstract Base Class)
// ======================================================
class Recipe {
protected:
    string name;
    vector<string> ingredients;
    int calories;
    int prepTimeMinutes;
    string cuisine;
    MealType mealType;

public:
    Recipe(string name, vector<string> ingredients, int calories,
           int prepTime, string cuisine, MealType mealType);

    virtual ~Recipe();

    // Pure Virtual Methods (Abstraction)
    virtual string getCategory() const = 0;
    virtual void display() const = 0;
    virtual json toJson() const = 0;

    // Getters (Encapsulation)
    string getName() const;
    int getCalories() const;
    int getPrepTime() const;
    string getCuisine() const;
    MealType getMealType() const;
    vector<string> getIngredients() const;

    // Utility
    bool containsIngredient(const string& ingredient) const;
    void showIngredients() const;
};

#endif

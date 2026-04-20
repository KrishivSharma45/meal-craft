#ifndef VEGETARIANRECIPE_H
#define VEGETARIANRECIPE_H

#include "Recipe.h"

// ======================================================
//  VEGETARIAN RECIPE (Derived Class)
// ======================================================
class VegetarianRecipe : public Recipe {
private:
    bool isJainFriendly;

public:
    VegetarianRecipe(string name, vector<string> ingredients, int calories,
                     int prepTime, string cuisine, MealType mealType,
                     bool jainFriendly = false);

    string getCategory() const override;
    bool getJainFriendly() const;
    void display() const override;
    json toJson() const override;
};

#endif

#ifndef VEGANRECIPE_H
#define VEGANRECIPE_H

#include "Recipe.h"

// ======================================================
//  VEGAN RECIPE (Derived Class)
// ======================================================
class VeganRecipe : public Recipe {
private:
    bool isGlutenFree;

public:
    VeganRecipe(string name, vector<string> ingredients, int calories,
                int prepTime, string cuisine, MealType mealType,
                bool glutenFree = false);

    string getCategory() const override;
    bool getGlutenFree() const;
    void display() const override;
    json toJson() const override;
};

#endif

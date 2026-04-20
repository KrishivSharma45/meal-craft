#ifndef NONVEGETARIANRECIPE_H
#define NONVEGETARIANRECIPE_H

#include "Recipe.h"

// ======================================================
//  NON-VEGETARIAN RECIPE (Derived Class)
// ======================================================
class NonVegetarianRecipe : public Recipe {
private:
    string proteinSource;

public:
    NonVegetarianRecipe(string name, vector<string> ingredients, int calories,
                        int prepTime, string cuisine, MealType mealType,
                        string proteinSrc);

    string getCategory() const override;
    string getProteinSource() const;
    void display() const override;
    json toJson() const override;
};

#endif

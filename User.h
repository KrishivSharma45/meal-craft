#ifndef USER_H
#define USER_H

#include "Recipe.h"
#include "json.hpp"
using json = nlohmann::json;

// ======================================================
//  USER CLASS (Encapsulation)
// ======================================================
class User {
private:
    string name;
    int age;
    DietType dietPreference;
    vector<string> allergies;
    int dailyCalorieGoal;
    double height;
    double weight;
    string personalGoal;

public:
    User();
    User(string name, int age, DietType diet, vector<string> allergies, int calorieGoal, double h = 0, double w = 0, string goal = "");

    // Getters
    string getName() const;
    int getAge() const;
    DietType getDietPreference() const;
    vector<string> getAllergies() const;
    int getDailyCalorieGoal() const;
    double getHeight() const;
    double getWeight() const;
    string getPersonalGoal() const;

    // Setters
    void setName(string n);
    void setAge(int a);
    void setDietPreference(DietType d);
    void setDailyCalorieGoal(int c);
    void setHeight(double h);
    void setWeight(double w);
    void setPersonalGoal(string g);
    void addAllergy(string allergy);
    void clearAllergies();

    // Utility
    bool isAllergicTo(const Recipe* recipe) const;
    void displayProfile() const;
    json toJson() const;
};

// Interactive profile setup
User setupUserProfile();

#endif

#include "User.h"

User::User() : name("Guest"), age(0), dietPreference(VEGETARIAN), dailyCalorieGoal(2000), height(0), weight(0), personalGoal("maintain") {}

User::User(string name, int age, DietType diet, vector<string> allergies, int calorieGoal, double h, double w, string goal)
    : name(name), age(age), dietPreference(diet), allergies(allergies),
      dailyCalorieGoal(calorieGoal), height(h), weight(w), personalGoal(goal) {}

// Getters
string User::getName() const { return name; }
int User::getAge() const { return age; }
DietType User::getDietPreference() const { return dietPreference; }
vector<string> User::getAllergies() const { return allergies; }
int User::getDailyCalorieGoal() const { return dailyCalorieGoal; }

// Setters
void User::setName(string n) { name = n; }
void User::setAge(int a) { age = a; }
void User::setDietPreference(DietType d) { dietPreference = d; }
void User::setDailyCalorieGoal(int c) { dailyCalorieGoal = c; }
void User::setHeight(double h) { height = h; }
void User::setWeight(double w) { weight = w; }
void User::setPersonalGoal(string g) { personalGoal = g; }

double User::getHeight() const { return height; }
double User::getWeight() const { return weight; }
string User::getPersonalGoal() const { return personalGoal; }
void User::addAllergy(string allergy) { allergies.push_back(allergy); }
void User::clearAllergies() { allergies.clear(); }

bool User::isAllergicTo(const Recipe* recipe) const {
    for (const auto& allergy : allergies) {
        if (recipe->containsIngredient(allergy)) return true;
    }
    return false;
}

void User::displayProfile() const {
    cout << "\n  ============= USER PROFILE ===============" << endl;
    cout << "    Name           : " << name << endl;
    cout << "    Age            : " << age << endl;
    cout << "    Diet Preference: " << dietTypeToString(dietPreference) << endl;
    cout << "    Calorie Goal   : " << dailyCalorieGoal << " kcal/day" << endl;
    cout << "    Allergies      : ";
    if (allergies.empty()) {
        cout << "None" << endl;
    } else {
        for (size_t i = 0; i < allergies.size(); i++) {
            cout << allergies[i];
            if (i < allergies.size() - 1) cout << ", ";
        }
        cout << endl;
    }
    cout << "  ===========================================" << endl;
}

json User::toJson() const {
    json j;
    j["name"] = name;
    j["age"] = age;
    j["dietPreference"] = dietTypeToString(dietPreference);
    j["dailyCalorieGoal"] = dailyCalorieGoal;
    j["height"] = height;
    j["weight"] = weight;
    j["personalGoal"] = personalGoal;
    json arr = json::array();
    for(const auto& a : allergies) arr.push_back(a);
    j["allergies"] = arr;
    return j;
}

// Interactive profile setup (free function)
User setupUserProfile() {
    string name;
    int age, dietChoice, calorieGoal, numAllergies;
    vector<string> allergies;

    cout << "\n  ========= CREATE YOUR PROFILE =========\n" << endl;

    cout << "  Enter your name: ";
    getline(cin, name);

    cout << "  Enter your age: ";
    cin >> age;

    cout << "\n  Select dietary preference:" << endl;
    cout << "    1. Vegetarian" << endl;
    cout << "    2. Non-Vegetarian" << endl;
    cout << "    3. Vegan" << endl;
    cout << "  Choice: ";
    cin >> dietChoice;

    DietType diet;
    switch (dietChoice) {
        case 1: diet = VEGETARIAN; break;
        case 2: diet = NON_VEGETARIAN; break;
        case 3: diet = VEGAN; break;
        default: diet = VEGETARIAN; break;
    }

    cout << "\n  Enter daily calorie goal (e.g., 2000): ";
    cin >> calorieGoal;

    cout << "\n  How many food allergies do you have? (0 if none): ";
    cin >> numAllergies;
    cin.ignore();

    for (int i = 0; i < numAllergies; i++) {
        string allergy;
        cout << "    Allergy " << (i + 1) << ": ";
        getline(cin, allergy);
        allergies.push_back(allergy);
    }

    cout << "\n  Profile created successfully!\n" << endl;
    return User(name, age, diet, allergies, calorieGoal);
}

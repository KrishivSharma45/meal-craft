#include "AuthSystem.h"
#include <iostream>
#include <fstream>
#include "json.hpp"

using json = nlohmann::json;

AuthSystem::AuthSystem() : loggedInUser(nullptr) {
    loadFromFile();
}

AuthSystem::~AuthSystem() {}

bool AuthSystem::registerUser(const User& user) {
    for (const auto& u : users) {
        if (u.getName() == user.getName()) {
            return false; // Name already exists (acting as username)
        }
    }
    users.push_back(user);
    saveToFile();
    return true;
}

bool AuthSystem::login(const std::string& name) {
    for (auto& u : users) {
        if (u.getName() == name) {
            loggedInUser = &u;
            return true;
        }
    }
    return false;
}

void AuthSystem::logout() {
    loggedInUser = nullptr;
}

User* AuthSystem::getCurrentUser() const {
    return loggedInUser;
}

void AuthSystem::updateUser(const User& updatedUser) {
    if (loggedInUser && loggedInUser->getName() == updatedUser.getName()) {
        *loggedInUser = updatedUser;
        saveToFile();
    }
}

void AuthSystem::saveToFile() const {
    json arr = json::array();
    for (const auto& u : users) {
        arr.push_back(u.toJson());
    }
    std::ofstream file("users.json");
    if (file.is_open()) {
        file << arr.dump(4);
    }
}

void AuthSystem::loadFromFile() {
    std::ifstream file("users.json");
    if (file.is_open()) {
        try {
            json arr;
            file >> arr;
            for (const auto& item : arr) {
                std::string name = item.value("name", "Unknown");
                int age = item.value("age", 0);
                std::string dietStr = item.value("dietPreference", "Vegetarian");
                DietType dt = VEGETARIAN;
                if (dietStr == "Vegan") dt = VEGAN;
                else if (dietStr == "Non-Vegetarian") dt = NON_VEGETARIAN;
                
                std::vector<std::string> allergies;
                if (item.contains("allergies") && item["allergies"].is_array()) {
                    for (const auto& a : item["allergies"]) {
                        allergies.push_back(a.get<std::string>());
                    }
                }
                int cal = item.value("dailyCalorieGoal", 2000);
                users.push_back(User(name, age, dt, allergies, cal));
            }
        } catch (...) {
            // file empty or invalid
        }
    }
}

#ifndef AUTHSYSTEM_H
#define AUTHSYSTEM_H

#include <vector>
#include <string>
#include "User.h"

class AuthSystem {
private:
    std::vector<User> users;
    User* loggedInUser;

public:
    AuthSystem();
    ~AuthSystem();

    bool registerUser(const User& user);
    bool login(const std::string& name);
    void logout();
    User* getCurrentUser() const;
    void updateUser(const User& updatedUser);

private:
    void saveToFile() const;
    void loadFromFile();
};

#endif

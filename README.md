<div align="center">

# 🥗 MealCraft 

**A High-Performance AI-Powered Personalized Meal Planner**

[![C++](https://img.shields.io/badge/C++-00599C?style=for-the-badge&logo=c%2B%2B&logoColor=white)](#) 
[![Javascript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#)
[![Status: Active](https://img.shields.io/badge/Status-Active-success?style=for-the-badge)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](#)

</div>

## 📌 Overview

**MealCraft** is a sophisticated full-stack web application designed to eliminate the daily guesswork behind healthy eating. By factoring in specific user biometrics—such as precise calorie goals, defined dietary restrictions (Vegan, Vegetarian, or Non-Veg), and food allergies—the application dynamically mathematically filters and suggests optimal, healthy meal plans through a high-performance C++ backend.

The central idea is simple: **Healthy eating shouldn't feel like a spreadsheet.** By offloading complex dietary matching algorithms to a fast C++ recommendation engine and presenting the data through a visually stunning HTML/JS frontend, MealCraft makes managing daily nutrition seamless.

## ✨ Features

*   🎯 **Personalized Recommendations:** Get meal plans customized strictly to your caloric needs.
*   🥗 **Dynamic Dietary Filtering:** Native support for mapping Vegetarian, Vegan, or Non-Vegetarian diet profiles.
*   📊 **Calorie & Macro Tracking:** Interactive dashboards with visual widgets calculating daily thresholds.
*   💨 **Lightning Fast Backend:** Built entirely on C++ using `httplib` for sub-millisecond route responses.
*   🎨 **Modern Premium UI:** A beautiful, responsive dark-themed grid layout utilizing glassmorphism and modern design principles.
*   📸 **High-Resolution Photography:** Every rendered recipe maps to high-fidelity AI-generated visuals.

## 🧠 How It Works

MealCraft runs on a fully decoupled REST framework. 

1.  **Input Configuration:** Users input their vital physical factors, allergies, and diet choices via the web-dashboard interface.
2.  **API Data Transmission:** The Vanilla Javascript frontend routes these parameters to the C++ backend listener (`httplib`) running on port `8080`.
3.  **Algorithmic Processing:** The `RecommendationEngine` evaluates hundreds of possible object instances mapped in the `MealPlanner`. It utilizes strict polymorphic checks to weed out invalid diets and mathematically adds passing nodes into a valid `MealPlan`.
4.  **JSON Rendering:** The backend dynamically serializes the valid plan into a lightweight JSON package that the frontend interprets to update DOM states. 

## 🏗️ Architecture

*   **Frontend Layer:** A lightweight Single Page Application (SPA) natively utilizing raw HTML, Vanilla JavaScript (`app.js`), and pure CSS (`style.css`). Eliminates framework bloat while providing maximum performance.
*   **Backend Layer:** Native C++ codebase utilizing `httplib.h` for HTTP bindings and `nlohmann/json` (`json.hpp`) for rapid object serialization.
*   **Data Models:** Completely Object-Oriented design structure utilizing Base Classes (`Recipe`) and Derived Interfaces (`VeganRecipe`, etc.) for seamless extensibility.

## 🧾 Tech Stack

| Domain | Technology / Library |
| :--- | :--- |
| **Backend Engine** | ISO Standard `C++17` |
| **Server Routing** | `cpp-httplib` (Header-only HTTP Server) |
| **Data Parsing** | `nlohmann/json` |
| **Frontend Framework** | HTML5, Vanilla JavaScript, CSS3 | 

## 📂 Project Structure

```text
/meal-craft
 ├── AuthSystem.cpp / .h           # Authentication logic handling
 ├── MealPlanner.cpp / .h          # Master database orchestrator
 ├── RecommendationEngine.cpp / .h # AI routing & diet constraint logic
 ├── Recipe.cpp / .h               # Base object parameters
 ├── VegetarianRecipe.cpp / .h     # Derived OOP diet class implementation
 ├── VeganRecipe.cpp / .h          # Derived OOP diet class implementation
 ├── NonVegetarianRecipe.cpp / .h  # Derived OOP diet class implementation
 ├── User.cpp / .h                 # Biometric tracking attributes 
 ├── main.cpp                      # HTTP API Entrypoint mapping
 ├── app.js                        # Frontend API query and DOM injection
 ├── index.html                    # Dashboard Entry Point 
 ├── style.css                     # Bento-grid styling tokens
 └── README.md                     # Project documentation
```

## ⚙️ Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/KrishivSharma45/meal-craft.git
   cd meal-craft
   ```

2. **Compile the C++ Backend**
   Requires compiling against standard HTTP socket libraries. 
   *(On Windows using G++ / MinGW)*
   ```bash
   g++ main.cpp MealPlan.cpp MealPlanner.cpp NonVegetarianRecipe.cpp Recipe.cpp RecommendationEngine.cpp User.cpp VeganRecipe.cpp VegetarianRecipe.cpp AuthSystem.cpp -o meal_planner.exe -lws2_32
   ```

3. **Initialize the Server**
   ```bash
   ./meal_planner.exe
   ```

4. **Launch the Client**
   Open your browser and navigate to `http://localhost:8080` to experience the dashboard.

## 🚀 Usage

1. Open the landing page and click **Login** or **Guest Setup**.
2. Set your dietary goals, for example: `Vegetarian` and `2200 kcal`.
3. View the **For You** screen on the dashboard displaying immediate meal matches.
4. Click the **Daily Plan** navigation pill to map out a mathematical layout for Breakfast, Lunch, Dinner, and Snacks.
5. Click heavily on different recipe cards to invoke modal popups holding specific macro breakdowns!

## 📸 Screenshots

> *Add application dashboard screenshot here*

> *Add daily layout visualization screenshot here*

## 🧪 Future Improvements

*   **Database Integration:** Phase out the in-memory vectors dynamically seeding from RAM to a persistent `SQLite` or `PostgreSQL` mapping protocol so profiles survive server reboots.
*   **AI Macro Recommendations:** Integration with local LLM frameworks pointing users towards dynamic ingredient substitutions for allergies dynamically.
*   **PWA Compatibility:** Porting the static frontend logic into a Progressive Web App structure to allow phone users off-line caching.

## 🤝 Contributing

Contributions make the open-source community an amazing place to learn!
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/NewAlgorithm`)
3. Commit your Changes (`git commit -m 'Added Keto Integration'`)
4. Push to the Branch (`git push origin feature/NewAlgorithm`)
5. Open a Pull Request!

## 📄 License

Distributed under the MIT License. See `LICENSE` for more explicit information.

## 👤 Author

**Krishiv Sharma**
*   GitHub: [KrishivSharma45](https://github.com/KrishivSharma45)

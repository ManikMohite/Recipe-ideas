import React, { useState, useEffect } from "react";

// LocalStorage helpers
const getFavs = () => {
  const stored = localStorage.getItem("favorites");
  return stored ? JSON.parse(stored) : [];
};

const saveFavs = (favs) => {
  localStorage.setItem("favorites", JSON.stringify(favs));
};

export default function TaylorRecipeIdeasApp() {
  const [ingredients, setIngredients] = useState(["chicken"]);
  const [input, setInput] = useState("");
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("results");
  const [favorites, setFavorites] = useState(() => getFavs());

  // Fetch meals from TheMealDB
  const fetchMeals = async () => {
    if (ingredients.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const query = ingredients.join(",");
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?i=${query}`
      );
      const data = await res.json();
      if (data.meals) {
        setMeals(data.meals);
      } else {
        setMeals([]);
      }
    } catch (err) {
      setError("⚠️ Failed to fetch recipes. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Add ingredient
  const addIngredient = () => {
    if (input.trim() && !ingredients.includes(input.trim())) {
      setIngredients([...ingredients, input.trim()]);
      setInput("");
    }
  };

  // Remove ingredient
  const removeIngredient = (item) => {
    setIngredients(ingredients.filter((ing) => ing !== item));
  };

  // Toggle favorite
  const toggleFavorite = (meal) => {
    let updated;
    if (favorites.find((f) => f.idMeal === meal.idMeal)) {
      updated = favorites.filter((f) => f.idMeal !== meal.idMeal);
    } else {
      updated = [...favorites, meal];
    }
    setFavorites(updated);
    saveFavs(updated);
  };

  // Auto fetch when ingredients change
  useEffect(() => {
    fetchMeals();
    // eslint-disable-next-line
  }, [ingredients]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-extrabold text-center mb-8 text-indigo-700">
          🍲 Taylor’s Recipe Ideas
        </h1>

        {/* Tabs */}
        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => setTab("results")}
            className={`px-5 py-2 rounded-xl font-semibold transition ${
              tab === "results"
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Results
          </button>
          <button
            onClick={() => setTab("favorites")}
            className={`px-5 py-2 rounded-xl font-semibold transition ${
              tab === "favorites"
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Favorites
          </button>
        </div>

        {/* Ingredient Input */}
        {tab === "results" && (
          <>
            <div className="flex gap-2 mb-6">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Add ingredient (e.g. chicken)"
                className="flex-1 border rounded-xl px-4 py-2 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button
                onClick={addIngredient}
                className="bg-indigo-600 text-white px-5 py-2 rounded-xl shadow hover:bg-indigo-700 transition"
              >
                Add
              </button>
            </div>

            {/* Selected Ingredients */}
            <div className="flex flex-wrap gap-2 mb-8">
              {ingredients.map((item) => (
                <span
                  key={item}
                  className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full flex items-center gap-2 text-sm shadow"
                >
                  {item}
                  <button
                    onClick={() => removeIngredient(item)}
                    className="text-indigo-600 hover:text-red-500 font-bold"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>

            {/* Results */}
            {loading && <p className="text-center">⏳ Loading...</p>}
            {error && <p className="text-red-500 text-center">{error}</p>}
            {!loading && meals.length === 0 && (
              <p className="text-center text-gray-600">
                No meals found. Try other ingredients.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {meals.map((meal) => (
                <div
                  key={meal.idMeal}
                  className="border rounded-xl p-4 shadow hover:shadow-lg transition bg-gray-50 flex flex-col"
                >
                  <img
                    src={meal.strMealThumb}
                    alt={meal.strMeal}
                    className="rounded-lg mb-3"
                  />
                  <h3 className="font-semibold mb-2 flex-1">{meal.strMeal}</h3>
                  <button
                    onClick={() => toggleFavorite(meal)}
                    className={`px-3 py-2 rounded-xl mt-auto ${
                      favorites.find((f) => f.idMeal === meal.idMeal)
                        ? "bg-red-500 text-white"
                        : "bg-gray-200 hover:bg-gray-300"
                    }`}
                  >
                    {favorites.find((f) => f.idMeal === meal.idMeal)
                      ? "❤️ Remove Favorite"
                      : "🤍 Add Favorite"}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Favorites */}
        {tab === "favorites" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {favorites.length === 0 && (
              <p className="text-center text-gray-600">
                No favorites yet. Add some!
              </p>
            )}
            {favorites.map((meal) => (
              <div
                key={meal.idMeal}
                className="border rounded-xl p-4 shadow bg-gray-50 flex flex-col"
              >
                <img
                  src={meal.strMealThumb}
                  alt={meal.strMeal}
                  className="rounded-lg mb-3"
                />
                <h3 className="font-semibold mb-2 flex-1">{meal.strMeal}</h3>
                <button
                  onClick={() => toggleFavorite(meal)}
                  className="bg-red-500 text-white px-3 py-2 rounded-xl mt-auto hover:bg-red-600 transition"
                >
                  Remove Favorite
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


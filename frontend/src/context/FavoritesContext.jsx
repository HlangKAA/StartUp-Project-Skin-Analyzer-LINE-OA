import React, { createContext, useState, useEffect, useContext } from "react";
import { getFavorites, addFavorite, removeFavorite } from "@services/api";
import { useLiff } from "@context/LiffContext";

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const { lineProfile } = useLiff();
  const [favorites, setFavorites] = useState(new Set());

  // Fetch favorites when user is logged in
  useEffect(() => {
    const fetchFavorites = async () => {
      if (lineProfile?.userId) {
        try {
          const favIds = await getFavorites(lineProfile.userId);
          setFavorites(new Set(favIds));
        } catch (e) {
          console.error("Failed to load favorites", e);
        }
      }
    };
    fetchFavorites();
  }, [lineProfile]);

  const toggleFavorite = async (productId) => {
    if (!lineProfile?.userId) return;

    // Optimistic UI update
    const isCurrentlyFavorite = favorites.has(productId);
    setFavorites((prev) => {
      const next = new Set(prev);
      if (isCurrentlyFavorite) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });

    try {
      if (isCurrentlyFavorite) {
        await removeFavorite(lineProfile.userId, productId);
      } else {
        await addFavorite(lineProfile.userId, productId);
      }
    } catch (e) {
      console.error("Failed to update favorite", e);
      // Revert if API fails
      setFavorites((prev) => {
        const next = new Set(prev);
        if (isCurrentlyFavorite) {
          next.add(productId);
        } else {
          next.delete(productId);
        }
        return next;
      });
    }
  };

  const isFavorite = (productId) => {
    return favorites.has(productId);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return context;
};

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  SlidersHorizontal,
  Search,
  Plus,
  Heart,
  ChevronRight,
} from "lucide-react";
import { useLiff } from "@context/LiffContext";
import { useFavorites } from "@context/FavoritesContext";
import {
  getAllProducts,
  getProductsBySkinType,
  getUserHistory,
} from "@services/api";

const categories = [
  { key: "all", label: "ทั้งหมด" },
  { key: "cleanser", label: "ทำความสะอาด" },
  { key: "serum", label: "เซรั่ม" },
  { key: "moisturizer", label: "มอยซ์เจอร์ไรเซอร์" },
  { key: "sunscreen", label: "กันแดด" },
  { key: "toner", label: "โทนเนอร์" },
  { key: "acne", label: "รักษาสิว" },
  { key: "foundation", label: "เมคอัพ" },
];

// Dynamic match score from product properties
const getMatchScore = (product, userSkinType) => {
  if (!userSkinType) return null;
  const scores = product.properties?.skin_match_score;
  if (scores && scores[userSkinType] !== undefined) {
    return scores[userSkinType];
  }
  // Fallback: exact match = 90, "all" target = 85, else 60
  if (product.target_skin_type === userSkinType) return 90;
  if (product.target_skin_type === "all") return 85;
  return 60;
};

const ShopPage = () => {
  const { lineProfile } = useLiff();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [aiMatchEnabled, setAiMatchEnabled] = useState(false);
  const [userSkinType, setUserSkinType] = useState(null);
  
  const { favorites, toggleFavorite } = useFavorites();
  const [showFavorites, setShowFavorites] = useState(false);
  const [sortOption, setSortOption] = useState("brand-asc"); // Default: Brand A-Z
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);

  // Fetch user's latest skin type for AI Match
  useEffect(() => {
    const fetchSkinType = async () => {
      if (lineProfile?.userId) {
        try {
          const history = await getUserHistory(lineProfile.userId);
          if (history && history.length > 0) {
            setUserSkinType(history[0].skin_type?.toLowerCase());
          }
        } catch (e) {
          console.error("Failed to fetch skin type", e);
        }
      }
    };
    fetchSkinType();
  }, [lineProfile]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        let data;
        if (aiMatchEnabled && userSkinType) {
          data = await getProductsBySkinType(userSkinType);
        } else {
          data = await getAllProducts();
        }
        setProducts(data || []);
      } catch (e) {
        console.error("Failed to fetch products", e);
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [aiMatchEnabled, userSkinType]);





  // Filter products by category and search
  const filteredProducts = useMemo(() => {
    let result = products;

    if (showFavorites) {
      result = result.filter(p => favorites.has(p.id));
    }

    if (activeCategory !== "all" && !showFavorites) {
      result = result.filter((p) => {
        const type = p.product_type?.toLowerCase() || "";
        // Group cleansing-related products under "cleanser"
        if (activeCategory === "cleanser") {
          return type.includes("cleans") || type === "cleanser";
        }
        if (activeCategory === "moisturizer") {
          return type.includes("moisturizer") || type.includes("cream") || type.includes("lotion") || type.includes("treatment") || type.includes("emulsion");
        }
        if (activeCategory === "foundation") { // "Makeup" in UI
          return type.includes("foundation") || type.includes("cushion") || type.includes("concealer") || type.includes("powder") || type.includes("highlighter") || type.includes("blush") || type.includes("primer");
        }
        if (activeCategory === "acne") {
          return type.includes("acne");
        }
        return type === activeCategory;
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q),
      );
    }

    return result.sort((a, b) => {
      switch (sortOption) {
        case "price-asc":
          return (a.price || 0) - (b.price || 0);
        case "price-desc":
          return (b.price || 0) - (a.price || 0);
        case "brand-asc":
          return (a.brand || "").localeCompare(b.brand || "");
        default:
          return 0;
      }
    });
  }, [products, activeCategory, searchQuery, sortOption, showFavorites, favorites]);

  const skinTypeLabel = userSkinType
    ? { dry: "ผิวแห้ง", oily: "ผิวมัน", normal: "ผิวธรรมดา" }[userSkinType] ||
      userSkinType
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/80 to-white pb-24 animate-fade-in">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-pink-100/50">
        <div className="flex items-center justify-between px-5 h-14 max-w-md mx-auto">
          <div className="relative">
            <button
              onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
              className="p-2 -ml-2 text-gray-500 hover:text-pink-500 transition-colors"
            >
              <SlidersHorizontal size={20} />
            </button>
            {isSortMenuOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <button
                  onClick={() => { setSortOption("brand-asc"); setIsSortMenuOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-pink-50 transition-colors ${sortOption === "brand-asc" ? "text-pink-500 font-medium bg-pink-50" : "text-gray-700"}`}
                >
                  แบรนด์ (A-Z)
                </button>
                <div className="h-px bg-gray-100 mx-3 my-1" />
                <button
                  onClick={() => { setSortOption("price-asc"); setIsSortMenuOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-pink-50 transition-colors ${sortOption === "price-asc" ? "text-pink-500 font-medium bg-pink-50" : "text-gray-700"}`}
                >
                  ราคา (ต่ำ - สูง)
                </button>
                <button
                  onClick={() => { setSortOption("price-desc"); setIsSortMenuOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-pink-50 transition-colors ${sortOption === "price-desc" ? "text-pink-500 font-medium bg-pink-50" : "text-gray-700"}`}
                >
                  ราคา (สูง - ต่ำ)
                </button>
              </div>
            )}
            {/* Backdrop for closing menu */}
            {isSortMenuOpen && (
              <div
                className="fixed inset-0 z-40 bg-transparent"
                onClick={() => setIsSortMenuOpen(false)}
              />
            )}
          </div>
          <h1 className="text-lg font-bold text-gray-800">
            {showFavorites ? "My Favorites" : "Lumina Shop"}
          </h1>
          <div className="flex items-center -mr-2">
            <button
              onClick={() => setShowFavorites(!showFavorites)}
              className={`p-2 transition-colors relative ${showFavorites ? "text-pink-500" : "text-gray-500 hover:text-pink-500"}`}
            >
              <Heart size={20} fill={showFavorites ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4">
        {/* AI Personal Match Banner */}
        <div className="bg-gradient-to-r from-pink-50 to-pink-100/80 rounded-2xl p-4 mb-5 border border-pink-100 relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-28 h-28 bg-pink-200/30 rounded-full blur-2xl" />
          <div className="absolute -right-2 -bottom-8 w-20 h-20 bg-pink-300/20 rounded-full blur-xl" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-1">
              <div>
                <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                  ✨ AI Personal Match
                </h3>
                {userSkinType ? (
                  <p className="text-xs text-pink-500 mt-0.5">
                    ผลวิเคราะห์ผิวล่าสุด:{" "}
                    <span className="font-semibold">{skinTypeLabel}</span>
                  </p>
                ) : (
                  <p className="text-xs text-gray-400 mt-0.5">
                    สแกนผิวก่อนเพื่อใช้ฟีเจอร์นี้
                  </p>
                )}
              </div>

              {/* Toggle Switch */}
              <button
                onClick={() =>
                  userSkinType && setAiMatchEnabled(!aiMatchEnabled)
                }
                className={`relative w-12 h-7 rounded-full transition-all duration-300 ${
                  aiMatchEnabled
                    ? "bg-gradient-to-r from-pink-400 to-pink-500 shadow-md shadow-pink-200"
                    : "bg-gray-200"
                } ${!userSkinType ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <div
                  className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-all duration-300 ${
                    aiMatchEnabled ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            {aiMatchEnabled && userSkinType && (
              <p className="text-[11px] text-gray-500 mt-2 bg-white/60 rounded-lg px-3 py-1.5">
                💡 แนะนำผลิตภัณฑ์ที่เหมาะกับ <strong>{skinTypeLabel}</strong>{" "}
                ของคุณ
              </p>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="ค้นหาสกินแคร์ที่คุณต้องการ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-300 transition-all"
          />
        </div>

        {/* Category Tabs (Hide when showing favorites) */}
        {!showFavorites && (
          <div className="flex gap-2 mb-5 overflow-x-auto pb-1 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat.key
                    ? "bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-md shadow-pink-200"
                    : "bg-white text-gray-500 border border-gray-200 hover:border-pink-200 hover:text-pink-500"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Section Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-800">
            {showFavorites ? "รายการที่คุณถูกใจ" : "คัดสรรมาเพื่อคุณ"}
          </h2>
          {!showFavorites && (
            <button className="text-pink-500 text-sm font-medium flex items-center gap-0.5 hover:text-pink-600 transition-colors">
              ดูทั้งหมด <ChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-3 animate-pulse border border-gray-100"
              >
                <div className="aspect-square bg-gray-100 rounded-xl mb-3" />
                <div className="h-3 bg-gray-100 rounded w-20 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-full mb-1" />
                <div className="h-4 bg-gray-100 rounded w-16" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
              {showFavorites ? (
                <Heart size={28} className="text-pink-300" />
              ) : (
                <Search size={28} className="text-pink-300" />
              )}
            </div>
            <p className="text-gray-400 text-sm">
              {showFavorites ? "ยังไม่มีรายการที่ถูกใจ" : "ไม่พบสินค้าที่ค้นหา"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => {
              const matchScore =
                aiMatchEnabled && userSkinType
                  ? getMatchScore(product, userSkinType)
                  : null;
              const isFav = favorites.has(product.id);

              return (
                <div
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group cursor-pointer"
                >
                  {/* Image Container */}
                  <div className="relative aspect-square bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
                    {product.image_url ? (
                      <img
                        src={
                          product.image_url?.startsWith("http")
                            ? product.image_url
                            : `${import.meta.env.VITE_API_BASE_URL || ""}${product.image_url}`
                        }
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag size={32} className="text-gray-300" />
                      </div>
                    )}

                    {/* Match Badge - Moved to Top Right */}
                    {matchScore && (
                      <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 flex items-center gap-1 shadow-sm border border-pink-100">
                        <Heart
                          size={12}
                          className="text-pink-500"
                          fill="currentColor"
                        />
                        <span className="text-xs font-bold text-pink-500">
                          {matchScore}% Match
                        </span>
                      </div>
                    )}

                    {/* Favorite Button - Moved to Top Left */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(product.id);
                      }}
                      className="absolute top-2.5 left-2.5 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-white transition-colors hover:scale-105 active:scale-95"
                    >
                      <Heart
                        size={18}
                        className={`transition-colors duration-300 ${isFav ? "text-pink-500 stroke-pink-500" : "text-gray-400 stroke-gray-400"}`}
                        fill={isFav ? "currentColor" : "none"}
                      />
                    </button>

                    {/* Add Button */}
                    <button className="absolute bottom-2.5 right-2.5 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-pink-50 hover:scale-110 transition-all">
                      <Plus size={16} className="text-gray-600" />
                    </button>
                  </div>

                  {/* Product Info */}
                  <div className="p-3">
                    <p className="text-[10px] font-bold text-pink-400 uppercase tracking-wider mb-0.5">
                      {product.brand || "LUMINA BLOOM"}
                    </p>
                    <h3 className="text-sm font-semibold text-gray-800 leading-tight line-clamp-1 mb-1">
                      {product.name}
                    </h3>
                    <p className="text-sm font-bold text-gray-700">
                      ฿{product.price?.toLocaleString() || "0"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Spacer */}
        <div className="h-8" />
      </div>
    </div>
  );
};

export default ShopPage;

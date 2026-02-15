import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Share2, Heart, ShoppingBag, Star, ExternalLink } from "lucide-react";
import { useLiff } from "@context/LiffContext";
import { useFavorites } from "@context/FavoritesContext";
import { getProductById } from "@services/api";

// Dynamic match score from product properties
const getMatchScore = (product, userSkinType) => {
  if (!userSkinType) return null;
  const scores = product?.properties?.skin_match_score;
  if (scores && scores[userSkinType] !== undefined) {
    return scores[userSkinType];
  }
  if (product?.target_skin_type === userSkinType) return 90;
  if (product?.target_skin_type === "all") return 85;
  return 60;
};

const getMatchLabel = (score) => {
  if (score >= 95) return { text: "EXCELLENT", color: "bg-green-100 text-green-600" };
  if (score >= 90) return { text: "GREAT", color: "bg-blue-100 text-blue-600" };
  if (score >= 80) return { text: "GOOD", color: "bg-yellow-100 text-yellow-600" };
  return { text: "FAIR", color: "bg-gray-100 text-gray-500" };
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lineProfile } = useLiff();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { isFavorite, toggleFavorite } = useFavorites();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [userSkinType, setUserSkinType] = useState(null);

  // Fetch user skin type
  useEffect(() => {
    const fetchSkinType = async () => {
      if (lineProfile?.userId) {
        try {
          const { getUserHistory } = await import("@services/api");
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

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const data = await getProductById(id);
        setProduct(data);
      } catch (e) {
        console.error("Failed to fetch product", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white animate-pulse">
        <div className="h-14 bg-white/80" />
        <div className="aspect-square bg-gray-100 mx-4 mt-4 rounded-3xl" />
        <div className="px-6 mt-6 space-y-3">
          <div className="h-4 bg-gray-100 rounded w-24" />
          <div className="h-7 bg-gray-100 rounded w-48" />
          <div className="h-6 bg-gray-100 rounded w-20" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">ไม่พบสินค้า</p>
          <button
            onClick={() => navigate("/shop")}
            className="mt-4 text-pink-500 font-medium"
          >
            กลับหน้า Shop
          </button>
        </div>
      </div>
    );
  }

  const matchScore = getMatchScore(product, userSkinType);
  const matchLabel = matchScore ? getMatchLabel(matchScore) : null;

  // Read from properties or fallback
  const ingredients = product.properties?.ingredients || "Natural Extracts";
  const benefits = product.properties?.benefits || "บำรุงผิวอย่างอ่อนโยน";

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/60 to-white pb-6 animate-fade-in">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-pink-100/50">
        <div className="flex items-center justify-between px-4 h-14 max-w-md mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-pink-50 transition-colors"
          >
            <ChevronLeft size={22} className="text-gray-600" />
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-pink-50 transition-colors">
            <Share2 size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto">
        {/* Product Image */}
        <div className="relative mx-4 mt-3 rounded-3xl overflow-hidden bg-gradient-to-br from-pink-50 via-white to-pink-100/50 border border-pink-100/60">
          <div className="aspect-square flex items-center justify-center p-8">
            {product.image_url ? (
              <img
                src={product.image_url?.startsWith("http") ? product.image_url : `${import.meta.env.VITE_API_BASE_URL || ""}${product.image_url}`}
                alt={product.name}
                className={`max-w-full max-h-full object-contain drop-shadow-lg transition-all duration-700 ${
                  imageLoaded ? "opacity-100 scale-100" : "opacity-0 scale-95"
                }`}
                onLoad={() => setImageLoaded(true)}
              />
            ) : (
              <ShoppingBag size={64} className="text-gray-300" />
            )}
          </div>

          {/* Decorative blobs */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-pink-100/40 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-pink-200/30 rounded-full blur-2xl pointer-events-none" />
        </div>

        {/* Product Info */}
        <div className="px-6 mt-5">
          {/* Brand */}
          <p className="text-xs font-bold text-pink-400 uppercase tracking-[0.15em] mb-1">
            {product.brand || "LUMINA BLOOM"}
          </p>

          {/* Name + Favorite */}
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-bold text-gray-800 leading-tight">
              {product.name}
            </h1>
            <button
              onClick={() => toggleFavorite(product.id)}
              className="mt-1 shrink-0"
            >
              <Heart
                size={24}
                className={`transition-colors ${
                  isFavorite(product.id) ? "text-pink-500 fill-pink-500" : "text-gray-300"
                }`}
              />
            </button>
          </div>

          {/* Price */}
          <p className="text-2xl font-bold text-gray-800 mt-2">
            ฿{product.price?.toLocaleString() || "0"}
          </p>
        </div>

        {/* AI Match Badge */}
        {matchScore && matchLabel && (
        <div className="mx-6 mt-5">
          <div className="bg-gradient-to-r from-pink-50 to-pink-100/60 rounded-2xl p-4 flex items-center gap-3.5 border border-pink-100">
            <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-sm shrink-0">
              <Star size={20} className="text-pink-500" fill="currentColor" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-gray-800">{matchScore}% Match</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${matchLabel.color}`}>
                  {matchLabel.text}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">เหมาะสำหรับผิวผสมของคุณ</p>
            </div>
          </div>
        </div>
        )}

        {/* Description */}
        <div className="px-6 mt-6">
          <h2 className="text-base font-bold text-gray-800 mb-2">รายละเอียดสินค้า</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            {product.description || product.describe || "ไม่มีรายละเอียดสินค้า"}
          </p>
        </div>

        {/* Info Cards - Horizontal full-width layout */}
        <div className="flex flex-col gap-3 mx-6 mt-5">
          <div className="bg-white rounded-2xl p-4 border border-pink-100/80 shadow-sm">
            <p className="text-[10px] font-bold text-pink-400 uppercase tracking-wider mb-1.5">
              ส่วนผสมหลัก
            </p>
            <p className="text-sm text-gray-700 font-medium leading-relaxed">
              {ingredients}
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-pink-100/80 shadow-sm">
            <p className="text-[10px] font-bold text-pink-400 uppercase tracking-wider mb-1.5">
              ผลลัพธ์
            </p>
            <p className="text-sm text-gray-700 font-medium leading-relaxed">
              {benefits}
            </p>
          </div>
        </div>

        {/* Buy Buttons */}
        <div className="px-6 mt-6 space-y-3 pb-4">
          {product.shopee_url && (
            <a
              href={product.shopee_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 w-full py-3.5 rounded-2xl font-bold text-white text-base shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform"
              style={{ background: "linear-gradient(135deg, #EE4D2D 0%, #FF6633 100%)" }}
            >
              <span className="text-lg">🛒</span>
              เลือกซื้อบน Shopee
              <ExternalLink size={16} className="opacity-70" />
            </a>
          )}

          {product.lazada_url && (
            <a
              href={product.lazada_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 w-full py-3.5 rounded-2xl font-bold text-white text-base shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform"
              style={{ background: "linear-gradient(135deg, #0F146D 0%, #1A1F87 100%)" }}
            >
              <span className="text-lg">📦</span>
              เลือกซื้อบน Lazada
              <ExternalLink size={16} className="opacity-70" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;

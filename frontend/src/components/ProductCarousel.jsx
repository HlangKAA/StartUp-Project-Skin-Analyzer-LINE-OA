import React from "react";

const ProductCarousel = ({ products }) => {
  if (!products || products.length === 0) return null;

  return (
    <div className="w-full mt-4">
      <h3 className="text-lg font-bold mb-3 text-gray-800">
        ✨ Recommended for You
      </h3>
      <div
        className="flex overflow-x-auto pb-4 gap-4 scrollbar-hide"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="shrink-0 w-48 bg-white rounded-xl shadow-md overflow-hidden border border-gray-100"
            style={{ scrollSnapAlign: "start" }}
          >
            <div className="h-32 bg-gray-100 relative">
              <img
                src={product.image_url?.startsWith("http") ? product.image_url : `${import.meta.env.VITE_API_BASE_URL || ""}${product.image_url}`}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-3">
              <span className="text-xs text-secondary-color font-semibold uppercase">
                {product.brand}
              </span>
              <h4 className="text-sm font-bold text-gray-800 leading-tight mt-1 mb-1">
                {product.name}
              </h4>
              <p className="text-xs text-gray-500 line-clamp-2">
                {product.description}
              </p>
              <div className="mt-2 flex justify-between items-center">
                <span className="text-primary-color font-bold text-sm">
                  ฿{product.price}
                </span>
                <button className="bg-primary-light/10 text-primary-color text-xs px-2 py-1 rounded-md">
                  Shop
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductCarousel;

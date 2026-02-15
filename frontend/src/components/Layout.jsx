import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Camera,
  User,
  ChevronLeft,
  ShoppingBag,
  Info,
} from "lucide-react";

// Page titles for header
const pageTitles = {
  "/welcome": "Lumina Check",
  "/": "Loading...", // Placeholder
  "/camera": "ถ่ายรูป",
  "/analyzing": "กำลังวิเคราะห์...",
  "/result": "ผลวิเคราะห์",
  "/profile": "โปรไฟล์",
  "/about": "เกี่ยวกับ",
  "/shop": "Lumina Shop",
  "/history": "ประวัติการวิเคราะห์",
};

// Navigation items
const navItems = [
  { path: "/shop", icon: ShoppingBag, label: "สินค้า" },
  { path: "/welcome", icon: Camera, label: "สแกนผิว" },
  // { path: "/favorites", icon: Heart, label: "สิ่งที่ชอบ" }, // Removed per request
  { path: "/profile", icon: User, label: "โปรไฟล์" },
  { path: "/about", icon: Info, label: "เกี่ยวกับแอพ" }, // Added per request
];

function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide nav on Loading, camera, analyzing and result pages (fullscreen experiences)
  // Also hide on product detail pages
  if (
    ["/", "/camera", "/analyzing", "/result", "/feedback"].includes(location.pathname) ||
    location.pathname.startsWith("/product")
  ) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-pink-100 safe-area-bottom z-50">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto">
        {navItems.map(({ path, icon: Icon, label }) => {
          // Active state check: simplified for direct matches
          // Special case: /welcome (Scan button) is active for /welcome
          const isActive = location.pathname === path;

          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-1 px-4 py-2 transition-all ${
                isActive
                  ? "text-pink-500 scale-105"
                  : "text-gray-400 hover:text-pink-400"
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-xs font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Header({ showBack = false, title }) {
  const location = useLocation();
  const navigate = useNavigate();
  const displayTitle = title || pageTitles[location.pathname] || "Lumina Check";

  // Hide header conditions:
  // 1. Loading page (/)
  // 2. Shop page (/shop) - because ShopPage has its own header
  // 3. Welcome page (/welcome) - it has its own prominent hero/header section
  if (
    location.pathname === "/" ||
    location.pathname === "/shop" ||
    location.pathname === "/history" ||
    location.pathname === "/feedback" ||
    (location.pathname === "/welcome" && !showBack) ||
    location.pathname.startsWith("/product")
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-pink-100">
      <div className="flex items-center h-14 px-4 max-w-md mx-auto">
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 text-pink-500 hover:bg-pink-50 rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
        )}
        <h1 className="flex-1 text-center text-lg font-semibold text-gray-800">
          {displayTitle}
        </h1>
        {showBack && <div className="w-10" />} {/* Spacer for centering */}
      </div>
    </header>
  );
}

export default function Layout({ children, showBack = false, title }) {
  const location = useLocation();
  // Check if current page should have bottom nav
  const hasBottomNav = !["/", "/camera", "/analyzing", "/result", "/feedback"].includes(
    location.pathname,
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex flex-col items-center">
      <div className="w-full max-w-md mx-auto flex flex-col min-h-screen">
        <Header showBack={showBack} title={title} />
        <main className={`flex-1 w-full px-4 ${hasBottomNav ? "pb-24" : ""}`}>
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}

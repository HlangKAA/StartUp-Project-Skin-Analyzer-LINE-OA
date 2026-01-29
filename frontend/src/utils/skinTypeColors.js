/**
 * Returns color scheme based on skin type for consistent UI theming
 * @param {string} type - The skin type (e.g., "Dry", "Oily", "Normal")
 * @returns {{ primary: string, light: string, emoji: string }}
 */
export const getSkinTypeColor = (type) => {
  const lowerType = type.toLowerCase();
  if (lowerType.includes("dry")) {
    return { primary: "#3b82f6", light: "#dbeafe", emoji: "💧" }; // Blue
  }
  if (lowerType.includes("oily")) {
    return { primary: "#f59e0b", light: "#fef3c7", emoji: "✨" }; // Amber
  }
  return { primary: "#10b981", light: "#d1fae5", emoji: "🌿" }; // Green for normal
};

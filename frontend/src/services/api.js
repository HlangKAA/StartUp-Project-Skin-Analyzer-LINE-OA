import axios from "axios";

// Add header to bypass ngrok browser warning
axios.defaults.headers.common["ngrok-skip-browser-warning"] = "true";

// In production, this should be the ngrok URL or your actual domain
// For local dev with proxy, we can use relative path or full path
// For local dev with proxy (and ngrok), we use relative path so requests go to the same origin
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// Utility to resize image
const resizeImage = (file, maxWidth = 1024) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            resolve(new File([blob], file.name, { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.8,
        );
      };
    };
  });
};

export const analyzeSkin = async (imageFile, lineUserId) => {
  try {
    // Resize image before upload to speed up transmission and processing
    const resizedFile = await resizeImage(imageFile);
    console.log(
      `Resized image: ${imageFile.size} -> ${resizedFile.size} bytes`,
    );

    const formData = new FormData();
    formData.append("file", resizedFile);
    formData.append("line_user_id", lineUserId);

    const response = await axios.post(`${API_BASE_URL}/api/analyze`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Analysis failed", error);
    throw error;
  }
};

export const getUserHistory = async (lineUserId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/history/${lineUserId}`,
    );
    return response.data.history;
  } catch (error) {
    console.error("Fetch history failed", error);
    return [];
  }
};

export const getUserProfile = async (lineUserId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/user/${lineUserId}`);
    return response.data;
  } catch (error) {
    console.error("Fetch profile failed", error);
    return null;
  }
};

export const updateUserProfile = async (lineUserId, profileData) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/api/user/${lineUserId}`,
      profileData,
    );
    return response.data;
  } catch (error) {
    console.error("Update profile failed", error);
    throw error;
  }
};

// Simple in-memory cache
let productsCache = null;

export const getAllProducts = async () => {
  if (productsCache) return productsCache;
  try {
    const response = await axios.get(`${API_BASE_URL}/api/products`);
    productsCache = response.data.products;
    return productsCache;
  } catch (error) {
    console.error("Fetch products failed", error);
    return [];
  }
};

export const getProductsBySkinType = async (skinType) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/products/skin-type/${skinType}`,
    );
    return response.data.products;
  } catch (error) {
    console.error("Fetch products by skin type failed", error);
    return [];
  }
};

export const getProductById = async (productId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/products/${productId}`,
    );
    return response.data;
  } catch (error) {
    console.error("Fetch product failed", error);
    return null;
  }
};

export const getFavorites = async (lineUserId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/favorites/${lineUserId}`,
    );
    return response.data.favorites;
  } catch (error) {
    console.error("Fetch favorites failed", error);
    return [];
  }
};

export const addFavorite = async (lineUserId, productId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/api/favorites`, {
      line_user_id: lineUserId,
      product_id: productId,
    });
    return response.data;
  } catch (error) {
    console.error("Add favorite failed", error);
    throw error;
  }
};

export const removeFavorite = async (lineUserId, productId) => {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/api/favorites/${lineUserId}/${productId}`,
    );
    return response.data;
  } catch (error) {
    console.error("Remove favorite failed", error);
    throw error;
  }
};

export const submitFeedback = async (lineUserId, feedbackData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/api/feedback`, {
      line_user_id: lineUserId,
      ...feedbackData,
    });
    return response.data;
  } catch (error) {
    console.error("Submit feedback failed", error);
    throw error;
  }
};

import axios from "axios";

// Add header to bypass ngrok browser warning
axios.defaults.headers.common["ngrok-skip-browser-warning"] = "true";

// In production, this should be the ngrok URL or your actual domain
// For local dev with proxy, we can use relative path or full path
// For local dev with proxy (and ngrok), we use relative path so requests go to the same origin
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export const analyzeSkin = async (imageFile, lineUserId) => {
  const formData = new FormData();
  formData.append("file", imageFile);
  formData.append("line_user_id", lineUserId);

  try {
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

export const getAllProducts = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/products`);
    return response.data.products;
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

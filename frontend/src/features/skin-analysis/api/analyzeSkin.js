import axios from "axios";

// In production, this should be the ngrok URL or your actual domain
// For local dev with proxy, we can use relative path or full path
// For local dev with proxy (and ngrok), we use relative path so requests go to the same origin
const API_BASE_URL = "";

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

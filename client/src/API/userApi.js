import axios from "axios";

const BASE_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:8000/api"; // Make sure this is: http://localhost:8000/api

export const registerUser = async (formData) => {
  try {
    const response = await axios.post(`${BASE_URL}/register`, formData, {
      withCredentials: true, // ✅ Needed for cookies/session
    });
    return response.data;
  } catch (error) {
    console.error("Registration error:", error);
    throw error;
  }
};

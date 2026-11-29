
import axios from "axios";

const adminAPI = axios.create({
  baseURL: "https://veloop-rewards-ky4a.onrender.com/api",
  headers: {
    "Content-Type": "application/json"
  }
});

adminAPI.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("adminToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default adminAPI;

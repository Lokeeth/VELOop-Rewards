
import axios from "axios";

const API = axios.create({
    baseURL: "https://veloop-rewards-ky4a.onrender.com/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach JWT token to requests
API.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default API;

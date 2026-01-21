// // src/services/api.js
// import axios from "axios";

// // http://192.168.1.10:5000/api/v1/onscan

// const api = axios.create({
//   // baseURL: "http://api-tagqq.xtown.in/api/v1/onscan",
//   baseURL: "http://192.168.1.25:5000/api/v1/onscan",

//   // timeout: 10000,
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// // 192.168.1.5:3000
// // tagqq.onrender.com

// api.interceptors.request.use(
//   (config) => {
//     const token =
//       sessionStorage.getItem("token") || sessionStorage.getItem("access_token");
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//       console.log("Authorization header set to:", config.headers.Authorization);
//     }
//     console.log();
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       sessionStorage.removeItem("token");
//     }
//     return Promise.reject(error);
//   }
// );

// export default api;

import axios from "axios";
import { authService } from "./authService";

const api = axios.create({
  baseURL: "http://192.168.1.17:5000/api/v1/onscan",
  headers: { "Content-Type": "application/json" },
});

// --- Prevent multiple refresh calls ---
let isRefreshing = false;
let failedQueue = [];

// Process failed requests once refresh complete
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If unauthorized (expired token)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = sessionStorage.getItem("refresh_token");

      if (!refreshToken) {
        sessionStorage.clear();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = "Bearer " + token;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;

      try {
        const result = await authService.refreshToken(refreshToken);

        const newAccess = result.accessToken;
        const newRefresh = result.refreshToken;

        // save tokens
        sessionStorage.setItem("token", newAccess);
        sessionStorage.setItem("refresh_token", newRefresh);

        api.defaults.headers.common["Authorization"] = "Bearer " + newAccess;

        processQueue(null, newAccess);
        isRefreshing = false;

        originalRequest.headers.Authorization = "Bearer " + newAccess;
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        isRefreshing = false;

        sessionStorage.clear();
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

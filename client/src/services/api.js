import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
const baseURL = import.meta.env.PROD
  ? "/api"
  : configuredApiUrl
    ? /\/api$/i.test(configuredApiUrl)
      ? configuredApiUrl
      : `${configuredApiUrl}/api`
    : "/api";

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("lisToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
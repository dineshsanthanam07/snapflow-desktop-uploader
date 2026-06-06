import axios from "axios";

const api = axios.create({
  baseURL: "https://get-your-pic.duckdns.org/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("snapflow_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Create axios instance with default headers
const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  register: (name, email, password) =>
    api.post("/auth/register", { name, email, password }),
  login: (email, password) => api.post("/auth/login", { email, password }),
  getCurrentUser: () => api.get("/auth/me"),
};

// Budget endpoints
export const budgetAPI = {
  getAll: (month) => api.get("/budgets", { params: { month } }),
  getById: (id) => api.get(`/budgets/${id}`),
  create: (data) => api.post("/budgets", data),
  update: (id, data) => api.put(`/budgets/${id}`, data),
  delete: (id) => api.delete(`/budgets/${id}`),
  // Budget line item endpoints
  addLine: (budgetId, data) => api.post(`/budgets/${budgetId}/lines`, data),
  updateLine: (budgetId, lineId, data) => api.put(`/budgets/${budgetId}/lines/${lineId}`, data),
  deleteLine: (budgetId, lineId) => api.delete(`/budgets/${budgetId}/lines/${lineId}`),
};

// Transaction endpoints
export const transactionAPI = {
  getAll: (params) => api.get("/transactions", { params }),
  getStats: () => api.get("/transactions/stats/summary"),
  create: (data) => api.post("/transactions", data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
};

// Category endpoints
export const categoryAPI = {
  getAll: (type) => api.get("/categories", { params: { type } }),
  create: (data) => api.post("/categories", data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export default api;

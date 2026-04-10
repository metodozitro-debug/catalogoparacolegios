import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const apiClient = axios.create({
  baseURL: API,
});

export const getPortalOverview = async () => {
  const response = await apiClient.get("/portal");
  return response.data;
};

const authHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const getResources = async (params = {}) => {
  const response = await apiClient.get("/resources", { params });
  return response.data;
};

export const submitContact = async (payload) => {
  const response = await apiClient.post("/contact", payload);
  return response.data;
};

export const getDownloadUrl = (slug) => `${API}/resources/${slug}/download`;
export const getStreamUrl = (slug) => `${API}/resources/${slug}/stream`;

export const registerUser = async (payload) => {
  const response = await apiClient.post("/auth/register", payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await apiClient.post("/auth/login", payload);
  return response.data;
};

export const loginAdmin = async (payload) => {
  const response = await apiClient.post("/auth/admin/login", payload);
  return response.data;
};

export const getCurrentSession = async (token) => {
  const response = await apiClient.get("/auth/me", authHeaders(token));
  return response.data;
};

export const getCategories = async () => {
  const response = await apiClient.get("/categories");
  return response.data;
};

export const getAdminOverview = async (token) => {
  const response = await apiClient.get("/admin/overview", authHeaders(token));
  return response.data;
};

export const getAdminResources = async (token) => {
  const response = await apiClient.get("/admin/resources", authHeaders(token));
  return response.data;
};

export const getAdminCategories = async (token) => {
  const response = await apiClient.get("/admin/categories", authHeaders(token));
  return response.data;
};

export const getAdminAdmins = async (token) => {
  const response = await apiClient.get("/admin/admins", authHeaders(token));
  return response.data;
};

export const getAdminSyncEvents = async (token) => {
  const response = await apiClient.get("/admin/sync-events", authHeaders(token));
  return response.data;
};

export const getAdminUsers = async (token) => {
  const response = await apiClient.get("/admin/users", authHeaders(token));
  return response.data;
};

export const getAdminDownloads = async (token) => {
  const response = await apiClient.get("/admin/downloads", authHeaders(token));
  return response.data;
};

export const getAdminContacts = async (token) => {
  const response = await apiClient.get("/admin/contacts", authHeaders(token));
  return response.data;
};

export const createCategory = async (token, payload) => {
  const response = await apiClient.post("/admin/categories", payload, authHeaders(token));
  return response.data;
};

export const createAdminAccount = async (token, payload) => {
  const response = await apiClient.post("/admin/admins", payload, authHeaders(token));
  return response.data;
};

export const deleteAdminAccount = async (token, adminId) => {
  const response = await apiClient.delete(`/admin/admins/${adminId}`, authHeaders(token));
  return response.data;
};

const buildResourceFormData = (payload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      formData.append(key, value);
    }
  });
  return formData;
};

export const createAdminResource = async (token, payload) => {
  const response = await apiClient.post("/admin/resources", buildResourceFormData(payload), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const updateAdminResource = async (token, resourceId, payload) => {
  const response = await apiClient.put(`/admin/resources/${resourceId}`, buildResourceFormData(payload), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

const extractFileName = (contentDisposition) => {
  if (!contentDisposition) return "recurso-descargable";
  const utfMatch = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch) return decodeURIComponent(utfMatch[1]);
  const fallbackMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  return fallbackMatch ? fallbackMatch[1] : "recurso-descargable";
};

export const downloadProtectedResource = async (slug, token) => {
  const response = await apiClient.get(`/resources/${slug}/download`, {
    responseType: "blob",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const fileName = extractFileName(response.headers["content-disposition"]);
  const url = window.URL.createObjectURL(response.data);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.URL.revokeObjectURL(url);
  return fileName;
};


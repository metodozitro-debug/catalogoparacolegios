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

export const getResources = async (params = {}) => {
  const response = await apiClient.get("/resources", { params });
  return response.data;
};

export const submitContact = async (payload) => {
  const response = await apiClient.post("/contact", payload);
  return response.data;
};

export const getDownloadUrl = (slug) => `${API}/resources/${slug}/download`;

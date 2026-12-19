const getBackendBaseUrl = () => {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    // Keep port 5000 for the backend, dynamically using the client's hostname
    return `http://${hostname}:5000`;
  }
  return "http://localhost:5000";
};

const API = `${getBackendBaseUrl()}/api`;

export const getImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (
    imagePath.startsWith("data:") ||
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath;
  }
  return `${getBackendBaseUrl()}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

const handleResponse = async (res) => {
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch (err) {
    throw new Error(`Failed to parse server response: ${text.substring(0, 100) || 'Empty response'}`);
  }

  if (!res.ok) {
    throw new Error(data.message || `HTTP Error! Status: ${res.status}`);
  }

  return data;
};

export const registerUser = (data) =>
  fetch(`${API}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(handleResponse);

export const loginUser = (data) =>
  fetch(`${API}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(handleResponse);

export const getCrops = () =>
  fetch(`${API}/crops`).then(handleResponse);

const getAuthHeaders = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const createCrop = (data) =>
  fetch(`${API}/crops`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }).then(handleResponse);

export const placeBid = (cropId, data) =>
  fetch(`${API}/crops/${cropId}/bid`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }).then(handleResponse);

export const verifyCrop = (cropId, data) =>
  fetch(`${API}/crops/${cropId}/verify`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }).then(handleResponse);

export const getMessages = (partnerId) =>
  fetch(`${API}/messages?partnerId=${encodeURIComponent(partnerId)}`, {
    headers: getAuthHeaders(),
  }).then(handleResponse);

export const sendMessage = (data) =>
  fetch(`${API}/messages`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  }).then(handleResponse);

export const getChatPartners = () =>
  fetch(`${API}/messages/partners`, {
    headers: getAuthHeaders(),
  }).then(handleResponse);
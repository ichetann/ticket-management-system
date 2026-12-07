import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL,
  withCredentials: true,
});

const MUTATING_METHODS = new Set(["post", "put", "patch", "delete"]);

let cachedCsrfToken = "";

const getCookie = (name) => {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : "";
};

export const setCsrfTokenCache = (token) => {
  if (token) {
    cachedCsrfToken = token;
  }
};

export const clearCsrfTokenCache = () => {
  cachedCsrfToken = "";
};

api.interceptors.request.use(async (config) => {
  const method = (config.method || "get").toLowerCase();
  if (!MUTATING_METHODS.has(method)) {
    return config;
  }

  let csrfToken = getCookie("csrfToken") || cachedCsrfToken;
  if (!csrfToken) {
    const { data } = await axios.get(`${baseURL}/auth/csrf-token`, {
      withCredentials: true,
    });
    csrfToken = data?.csrfToken || getCookie("csrfToken");
    setCsrfTokenCache(csrfToken);
  }

  if (csrfToken) {
    config.headers["X-CSRF-Token"] = csrfToken;
  }

  return config;
});

export default api;

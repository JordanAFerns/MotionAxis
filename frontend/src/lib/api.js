import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Storage can THROW in privacy-restricted contexts (Instagram/Facebook in-app
// browsers, Safari "Block All Cookies", private mode). Never let it crash the app.
export const safeStorage = {
  get(key) {
    try {
      return typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* storage blocked — ignore */
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      /* storage blocked — ignore */
    }
  },
};

export const api = axios.create({ baseURL: API });

export const mediaUrl = (path) => (path ? `${BACKEND_URL}${path}` : "");

api.interceptors.request.use((config) => {
  const token = safeStorage.get("ma_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const LOGO_URL = "/logo-mark.png";

export const IMG = {
  hero: "https://images.unsplash.com/photo-1706353399656-210cca727a33?crop=entropy&cs=srgb&fm=jpg&q=85",
  treat1: "https://images.unsplash.com/photo-1540205895360-4ad4cffb3aa8?crop=entropy&cs=srgb&fm=jpg&q=85",
  treat3: "https://images.pexels.com/photos/20860588/pexels-photo-20860588.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  doctor: "https://customer-assets-39nsmqrw.emergentagent.net/job_motion-axis/artifacts/pks0zbnt_WhatsApp%20Image%202026-07-29%20at%208.52.48%20AM.jpeg",
};

export const INSTAGRAM = "https://instagram.com/motionaxis.physio";
export const WHATSAPP = "https://wa.me/919075758378";
export const PHONE = "+91 90757 58378";
export const ADDRESS = "Bazar Peth, Pernem, Goa";

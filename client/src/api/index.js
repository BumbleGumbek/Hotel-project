import axios from "axios";
import configs from "../configs";

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const axiosAPI = axios.create({
  baseURL: configs.baseUrl,
});

axiosAPI.interceptors.request.use(
  function (config) {
    try {
      const raw = localStorage.getItem("userLogin");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.token === "string" && parsed.token) {
          config.headers.token = parsed.token;
        }
      }
    } catch {
      // localStorage không hợp lệ hoặc không khả dụng, bỏ qua
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

axiosAPI.interceptors.response.use(
  function (response) {
    return response.data;
  },
  function (error) {
    if (
      error.response &&
      error.response.status === 401 &&
      localStorage.getItem("userLogin") !== null
    ) {
      localStorage.removeItem("userLogin");
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }
    return Promise.reject(error);
  }
);

export default axiosAPI;

import axios from "axios";
import configs from "../configs";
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
    return Promise.reject(error);
  }
);

export default axiosAPI;

import { signInAPI, signUpAPI } from "../../api/auth";
import axiosAPI from "../../api";

// Decode phần payload của JWT (base64url), không verify chữ ký
const decodeJwtPayload = (token) => {
  try {
    const base64 = token.split(".")[1];
    if (!base64) return null;
    const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
};

const isTokenExpired = (token) => {
  const payload = decodeJwtPayload(token);
  return (
    payload &&
    typeof payload.exp === "number" &&
    payload.exp * 1000 <= Date.now()
  );
};

const normalizeUserLogin = (payload) => {
  if (!payload || typeof payload !== "object") return null;

  const user = payload.user;
  const id = user && (user.id ?? user._id);
  if (
    typeof payload.token !== "string" ||
    !payload.token ||
    !user ||
    typeof user !== "object" ||
    id === undefined ||
    id === null ||
    String(id).trim() === ""
  ) {
    return null;
  }

  const safeUser = { ...user };
  delete safeUser.password;
  return {
    token: payload.token,
    user: safeUser,
  };
};

const normalizeRegisteredUser = (response) => {
  const user = response && response.user;
  const id = user && (user.id ?? user._id);
  if (
    !user ||
    typeof user !== "object" ||
    id === undefined ||
    id === null ||
    String(id).trim() === ""
  ) {
    return null;
  }

  const safeUser = { ...user };
  delete safeUser.password;
  return {
    message: response.message,
    user: safeUser,
  };
};

const state = () => ({
  userRegister: {},
  userLogin: {},
});

const mutations = {
  setUserRegisterMutation(state, payload) {
    state.userRegister = payload;
  },
  setUserLoginMutation(state, payload) {
    const userLogin = normalizeUserLogin(payload);
    if (!userLogin) {
      throw new TypeError("Phản hồi đăng nhập không hợp lệ.");
    }
    localStorage.setItem("userLogin", JSON.stringify(userLogin));
    state.userLogin = userLogin;
  },
  setUserLoginFromLocalStorage(state, payload) {
    state.userLogin = normalizeUserLogin(payload) || {};
  },
  updateUserProfileMutation(state, updatedUser) {
    if (!updatedUser || typeof updatedUser !== "object") return;
    const currentToken = state.userLogin && state.userLogin.token;
    const currentUser = (state.userLogin && state.userLogin.user) || {};
    const newUser = { ...currentUser, ...updatedUser };
    delete newUser.password;
    const newUserLogin = {
      token: currentToken,
      user: newUser,
    };
    localStorage.setItem("userLogin", JSON.stringify(newUserLogin));
    state.userLogin = newUserLogin;
  },
};

const actions = {
  async signUpAction({ commit }, { data }) {
    const response = await signUpAPI(data);
    const userRegister = normalizeRegisteredUser(response);
    if (!userRegister) {
      throw new TypeError("Phản hồi đăng ký không hợp lệ.");
    }
    commit("setUserRegisterMutation", userRegister);
    return userRegister;
  },
  async signInAction({ commit }, { data }) {
    // Bước 1: Đăng nhập, nhận token
    const loginResponse = await signInAPI(data);
    const token =
      loginResponse && typeof loginResponse.token === "string"
        ? loginResponse.token
        : null;
    if (!token) {
      throw new TypeError("Đăng nhập thất bại: Backend không trả về token.");
    }

    // Bước 2: Decode JWT lấy id người dùng
    const jwtPayload = decodeJwtPayload(token);
    const userId =
      jwtPayload && (jwtPayload.id ?? jwtPayload._id ?? jwtPayload.sub);
    if (userId === undefined || userId === null || String(userId).trim() === "") {
      throw new TypeError("Đăng nhập thất bại: Không thể xác định ID người dùng từ token.");
    }

    // Bước 3: Lấy thông tin user đầy đủ — Interceptor sẽ tự gắn header token
    // vì Interceptor đọc localStorage, nhưng tại thời điểm này chưa có.
    // Truyền token trực tiếp qua header để đảm bảo request được xác thực.
    const user = await axiosAPI.get(`/api/users/${userId}`, {
      headers: { token },
    });
    if (!user || typeof user !== "object" || Array.isArray(user)) {
      throw new TypeError("Đăng nhập thất bại: Không lấy được thông tin người dùng.");
    }

    // Bước 4: Gộp { token, user } và lưu qua mutation
    commit("setUserLoginMutation", { token, user });
    return { token, user };
  },
  loadUserLoginFromLocalStorageAction({ commit }) {
    const storedLogin = localStorage.getItem("userLogin");
    if (!storedLogin) {
      commit("setUserLoginFromLocalStorage", {});
      return;
    }

    let parsedLogin;
    try {
      parsedLogin = JSON.parse(storedLogin);
    } catch {
      localStorage.removeItem("userLogin");
      commit("setUserLoginFromLocalStorage", {});
      return;
    }

    const userLogin = normalizeUserLogin(parsedLogin);
    if (!userLogin || isTokenExpired(userLogin.token)) {
      localStorage.removeItem("userLogin");
      commit("setUserLoginFromLocalStorage", {});
      return;
    }

    commit("setUserLoginMutation", userLogin);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};

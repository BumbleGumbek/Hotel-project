import axiosAPI from ".";

export const signUpAPI = (userRegister) => {
  return axiosAPI.post("/api/auth/register", userRegister);
};

export const signInAPI = (userLogin) => {
  return axiosAPI.post("/api/auth/login", userLogin);
};

export const updateUserAPI = (id, userData) => {
  return axiosAPI.put(`/api/users/${id}`, userData);
};

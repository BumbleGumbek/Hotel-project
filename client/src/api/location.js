import axiosAPI from ".";

export const getLocationListAPI = (location) => {
  return axiosAPI.get(`/api/locations?location=${location}`);
};

export const getAdminLocationListAPI = () => {
  return axiosAPI.get("/api/locations");
};

export const getLocationDetailAPI = (id) => {
  return axiosAPI.get(`/api/locations/${id}`);
};

export const createLocationAPI = (formData) => {
  return axiosAPI.post("/api/locations", formData);
};

export const updateLocationAPI = (id, locationData) => {
  return axiosAPI.put(`/api/locations/${id}`, locationData);
};

export const deleteLocationAPI = (id) => {
  return axiosAPI.delete(`/api/locations/${id}`);
};

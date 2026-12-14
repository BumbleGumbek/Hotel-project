import axiosAPI from ".";

export const getRoomListByLoactionAPI = (locationId) => {
  const url = locationId ? `/api/rooms?locationId=${locationId}` : "/api/rooms";

  return axiosAPI.get(url);
};

export const getRoomDetailAPI = (roomId) => {
  return axiosAPI.get(`/api/rooms/${roomId}`);
};

export const getAdminRoomListAPI = (params) => {
  return axiosAPI.get("/api/rooms", params ? { params } : undefined);
};

export const createRoomAPI = (formData) => {
  return axiosAPI.post("/api/rooms", formData);
};

export const updateRoomAPI = (roomId, formData) => {
  return axiosAPI.put(`/api/rooms/${roomId}`, formData);
};

export const deleteRoomAPI = (roomId) => {
  return axiosAPI.delete(`/api/rooms/${roomId}`);
};

export const bookingRoomAPI = (data) => {
  return axiosAPI.post("/api/bookings", data);
};

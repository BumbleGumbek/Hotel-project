import axiosAPI from ".";

export const getRoomListByLoactionAPI = (locationId) => {
  const url = locationId
    ? `/api/rooms?locationId=${locationId}`
    : "/api/rooms";

  return axiosAPI.get(url);
};

export const getRoomDetailAPI = (roomId) => {
  return axiosAPI.get(`/api/rooms/${roomId}`);
};

export const bookingRoomAPI = (data) => {
  return axiosAPI.post("/api/bookings", data);
};

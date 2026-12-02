import axiosAPI from ".";

export const getTicketListByUserAPI = () => {
  return axiosAPI.get("/api/bookings/my-bookings");
};

import { getTicketListByUserAPI } from "../../api/ticket";

const state = () => {
  return {
    roomsByUser: [],
  };
};

const mutations = {
  setTicketListByUserMutation(state, payload) {
    if (!Array.isArray(payload)) {
      state.roomsByUser = [];
      return;
    }
    const data = payload.map((item) => {
      const roomInfo = item.room || item.Room || {};
      return {
        ...roomInfo,
        id: roomInfo.id ?? item.roomId ?? item.id,
        _id: item.id,
        bookingId: item.id,
        roomId: item.roomId ?? roomInfo.id,
        name: roomInfo.name || item.roomName || "Phòng nghỉ sang trọng",
        image: roomInfo.image || item.image || "",
        price: roomInfo.price ?? item.price,
        checkIn: item.checkIn,
        checkOut: item.checkOut,
      };
    });
    state.roomsByUser = data;
  },
};

const actions = {
  async getTicketListByUserAction() {
    const res = await getTicketListByUserAPI();
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.data)) return res.data;
    if (res && Array.isArray(res.content)) return res.content;
    return [];
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};

import {
  bookingRoomAPI,
  getRoomDetailAPI,
  getRoomListByLoactionAPI,
} from "../../api/rooms";

const state = () => {
  return {
    roomList: [],
    roomDetail: {},
    isLoadingRoomList: false,
    roomListError: "",
    latestRoomListRequestId: 0,
  };
};

const mutations = {
  startRoomListRequestMutation(state) {
    state.latestRoomListRequestId += 1;
    state.isLoadingRoomList = true;
    state.roomListError = "";
  },
  setRoomListMutation(state, payload) {
    state.roomList = payload;
  },
  setRoomDetailMutation(state, payload) {
    state.roomDetail = payload;
  },
};

const actions = {
  async getRoomListAction({ commit, state }, payload) {
    commit("startRoomListRequestMutation");
    const requestId = state.latestRoomListRequestId;

    try {
      const data = await getRoomListByLoactionAPI(payload);
      if (requestId !== state.latestRoomListRequestId) return;

      let responseRoomList;
      if (Array.isArray(data)) {
        responseRoomList = data;
      } else if (data && Array.isArray(data.data)) {
        responseRoomList = data.data;
      } else {
        throw new TypeError("API phòng không trả về danh sách hợp lệ.");
      }

      const roomList = responseRoomList.filter(
        (room) => room && typeof room === "object" && !Array.isArray(room)
      );
      if (responseRoomList.length > 0 && roomList.length === 0) {
        throw new TypeError("Danh sách phòng không có phần tử hợp lệ.");
      }
      if (roomList.length !== responseRoomList.length) {
        const invalidRoomCount = responseRoomList.length - roomList.length;
        console.error(
          `Đã bỏ qua ${invalidRoomCount} phần tử phòng không hợp lệ.`
        );
      }
      commit("setRoomListMutation", roomList);
    } catch (error) {
      if (requestId !== state.latestRoomListRequestId) return;

      console.error("Lỗi lấy danh sách phòng:", error);
      commit("setRoomListMutation", []);
      state.roomListError =
        error instanceof TypeError
          ? "Dữ liệu danh sách phòng từ máy chủ không đúng định dạng."
          : "Hệ thống hiện chưa thể kết nối để lấy danh sách phòng. Quý khách vui lòng thử lại sau.";
    } finally {
      if (requestId === state.latestRoomListRequestId) {
        state.isLoadingRoomList = false;
      }
    }
  },
  async getRoomDetailAction({ commit }, payload) {
    const roomDetail = await getRoomDetailAPI(payload);
    commit("setRoomDetailMutation", roomDetail);
  },
  async bookingRoomAction(_, { data }) {
    return bookingRoomAPI(data);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};

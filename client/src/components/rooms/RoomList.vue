<template>
  <section class="hotel-room-list luxury-room-list">
    <div class="luxury-list-heading">
      <div class="heading-left">
        <h2>
          {{
            locationName
              ? `Phòng khách sạn tại ${locationName}`
              : "Danh sách phòng khách sạn"
          }}
        </h2>
        <span v-if="keyword" class="active-category-tag">
          Từ khóa: {{ keyword }}
        </span>
      </div>

      <div class="heading-right">
        <span class="count-badge">
          <strong>{{ filteredRoomList.length }}</strong> phòng phù hợp
        </span>
      </div>
    </div>

    <!-- Đang tải -->
    <div v-if="isLoading" class="luxury-room-empty">
      <div class="empty-icon-wrapper">
        <i class="im im-icon-Loading-3"></i>
      </div>
      <h3>Đang tải danh sách phòng...</h3>
      <p>Vui lòng chờ trong giây lát.</p>
    </div>

    <!-- Lỗi API -->
    <div v-else-if="loadError" class="luxury-room-empty">
      <div class="empty-icon-wrapper">
        <i class="im im-icon-Information"></i>
      </div>
      <h3>Không thể tải danh sách phòng</h3>
      <p>{{ loadError }}</p>
    </div>

    <!-- Có phòng -->
    <div v-else-if="filteredRoomList.length > 0" class="luxury-room-grid">
      <room-list-items
        v-for="(room, index) in filteredRoomList"
        :key="room.id !== undefined ? room.id : room._id || index"
        :room="room"
        :index="index"
      />
    </div>

    <!-- API thành công nhưng không có phòng phù hợp -->
    <div v-else class="luxury-room-empty">
      <div class="empty-icon-wrapper">
        <i class="im im-icon-Home"></i>
      </div>
      <h3>Không tìm thấy phòng phù hợp</h3>
      <p>
        {{
          keyword
            ? "Không có phòng nào khớp với từ khóa. Vui lòng thử tìm kiếm khác."
            : "Hiện chưa có phòng nào tại địa điểm này."
        }}
      </p>
    </div>
  </section>
</template>

<script>
import { computed } from "vue";
import { useStore } from "vuex";
import RoomListItems from "./RoomListItems.vue";

export default {
  name: "RoomList",

  components: {
    RoomListItems,
  },

  props: {
    keyword: {
      type: String,
      default: "",
    },
  },

  setup(props) {
    const store = useStore();

    const isRoomObject = (room) =>
      room && typeof room === "object" && !Array.isArray(room);
    const roomList = computed(() => {
      const rooms = store.state.rooms.roomList;
      return Array.isArray(rooms) ? rooms.filter(isRoomObject) : [];
    });
    const isLoading = computed(() => store.state.rooms.isLoadingRoomList);
    const loadError = computed(() => store.state.rooms.roomListError || "");
    const locationName = computed(() => {
      const location = roomList.value[0] && roomList.value[0].location;
      return location && (location.province || location.name);
    });

    const filteredRoomList = computed(() => {
      let list = roomList.value;

      const search = props.keyword.trim().toLocaleLowerCase();

      if (search) {
        list = list.filter((room) => {
          const name =
            typeof room.name === "string" ? room.name.toLocaleLowerCase() : "";
          const desc =
            typeof room.description === "string"
              ? room.description.toLocaleLowerCase()
              : "";

          return name.includes(search) || desc.includes(search);
        });
      }

      return list;
    });

    return {
      filteredRoomList,
      isLoading,
      loadError,
      locationName,
    };
  },
};
</script>

<style scoped lang="scss" src="../../assets/css/room-list.scss"></style>

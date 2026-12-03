<template>
  <section class="hotel-room-list luxury-room-list">
    <div class="luxury-list-heading">
      <div class="heading-left">
        <h2>
          {{
            locationName
              ? `Nơi lưu trú tại ${locationName}`
              : "Danh sách nơi lưu trú"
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
            ? "Không có nơi lưu trú nào khớp với từ khóa. Vui lòng thử tìm kiếm khác."
            : "Hiện chưa có nơi lưu trú nào tại địa điểm này."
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

<style lang="scss" scoped>
.luxury-room-list {
  width: 100%;

  .luxury-list-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 25px;
    padding-bottom: 15px;
    border-bottom: 1px solid rgba(223, 186, 115, 0.25);

    .heading-left {
      display: flex;
      align-items: center;
      gap: 12px;

      h2 {
        margin: 0;
        font-size: 22px;
        font-weight: 700;
        color: #2b2520;
      }

      .active-category-tag {
        font-size: 12px;
        font-weight: 600;
        color: #b38e44;
        background: rgba(223, 186, 115, 0.15);
        padding: 3px 10px;
        border-radius: 12px;
      }
    }

    .heading-right {
      .count-badge {
        font-size: 14px;
        color: #6d645a;

        strong {
          color: #b38e44;
          font-size: 16px;
        }
      }
    }
  }

  .luxury-room-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }

  .luxury-room-empty {
    padding: 70px 25px;
    text-align: center;
    background: #ffffff;
    border-radius: 14px;
    border: 1px dashed rgba(223, 186, 115, 0.4);
    box-shadow: 0 4px 20px rgba(43, 37, 32, 0.04);
    max-width: 600px;
    margin: 30px auto;

    .empty-icon-wrapper {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: rgba(223, 186, 115, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px auto;

      i {
        color: #b38e44;
        font-size: 26px;
      }
    }

    h3 {
      font-size: 20px;
      font-weight: 700;
      color: #2b2520;
      margin: 0 0 10px 0;
    }

    p {
      color: #7a7065;
      font-size: 14px;
      line-height: 1.6;
      margin: 0;
    }
  }

  @media (max-width: 991px) {
    .luxury-room-grid {
      grid-template-columns: 1fr;
      gap: 22px;
    }
  }

  @media (max-width: 767px) {
    .luxury-list-heading {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;

      .heading-left {
        h2 {
          font-size: 18px;
        }
      }
    }
  }
}
</style>

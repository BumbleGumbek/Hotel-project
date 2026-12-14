<template>
  <div class="luxury-room-card-wrapper">
    <div
      class="luxury-room-item-card"
      :class="{ 'room-card-disabled': !roomId }"
      :aria-disabled="!roomId"
      @click="handleClickRoom"
    >
      <!-- Media: Ảnh phòng lớn, sắc nét -->
      <div class="luxury-room-media">
        <img
          v-if="room.image && !imageUnavailable"
          :src="room.image"
          :alt="room.name"
          loading="lazy"
          @error="handleImageError"
        />
        <div v-else class="luxury-room-image-empty">Chưa có hình ảnh</div>

        <!-- Lớp gradient bảo vệ ánh sáng -->
        <div v-if="room.image && !imageUnavailable" class="media-overlay"></div>
      </div>

      <!-- Content -->
      <div class="luxury-room-content">
        <div class="luxury-room-header">
          <div class="header-main">
            <h3 class="luxury-room-title">{{ room.name }}</h3>
          </div>
          <div class="luxury-price-box">
            <span class="price-amount">{{ formatPrice(room.price) }}</span>
            <span class="price-unit">VNĐ / đêm</span>
          </div>
        </div>

        <!-- Thông số phòng thực tế từ API: Sức chứa, phòng ngủ, phòng tắm -->
        <div class="luxury-room-meta">
          <span v-if="room.guests" class="meta-item">
            <i class="im im-icon-Male-2"></i>
            {{ room.guests }} khách
          </span>

          <span v-if="room.bedRoom" class="meta-item">
            <i class="im im-icon-Sleeping"></i>
            {{ room.bedRoom }} phòng ngủ
          </span>

          <span v-if="room.bath" class="meta-item">
            <i class="im im-icon-Bathtub"></i>
            {{ room.bath }} phòng tắm
          </span>
        </div>

        <!-- Mô tả phòng nếu có từ dữ liệu -->
        <p v-if="room.description" class="luxury-room-description">
          {{ room.description }}
        </p>

        <!-- Tiện nghi thực tế từ dữ liệu phòng -->
        <div class="luxury-room-amenities" v-if="hasAmenities">
          <span v-if="room.wifi" class="amenity-tag" title="Wifi tốc độ cao">
            <i class="im im-icon-Wifi"></i> Wifi
          </span>
          <span v-if="room.pool" class="amenity-tag" title="Hồ bơi">
            <i class="im im-icon-Swimming"></i> Hồ bơi
          </span>
          <span
            v-if="room.hotTub"
            class="amenity-tag"
            title="Bồn tắm nước nóng"
          >
            <i class="im im-icon-Bathtub"></i> Bồn nước nóng
          </span>
          <span v-if="room.cableTV" class="amenity-tag" title="Truyền hình cáp">
            <i class="im im-icon-Old-TV"></i> TV Cáp
          </span>
          <span v-if="room.elevator" class="amenity-tag" title="Thang máy">
            <i class="im im-icon-Building"></i> Thang máy
          </span>
          <span v-if="room.heating" class="amenity-tag" title="Hệ thống sưởi">
            <i class="im im-icon-Sun"></i> Sưởi ấm
          </span>
        </div>

        <!-- Nút hành động -->
        <div class="luxury-room-footer">
          <button
            type="button"
            class="luxury-detail-btn"
            :disabled="!roomId"
            @click.stop="handleClickRoom"
          >
            <span>Xem chi tiết</span>
            <i class="im im-icon-Right-2"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";

export default {
  name: "RoomListItems",
  props: {
    room: {
      type: Object,
      required: true,
    },
    index: {
      type: Number,
      default: 0,
    },
  },

  setup(props) {
    const router = useRouter();
    const imageUnavailable = ref(false);

    const roomId = computed(() =>
      props.room.id !== undefined && props.room.id !== null
        ? props.room.id
        : props.room._id
    );

    const handleClickRoom = () => {
      if (
        roomId.value === undefined ||
        roomId.value === null ||
        roomId.value === ""
      ) {
        return;
      }

      router.push({
        name: "RoomDetail",
        params: { roomId: roomId.value },
      });
    };

    watch(
      () => props.room.image,
      () => {
        imageUnavailable.value = false;
      }
    );

    const handleImageError = () => {
      imageUnavailable.value = true;
    };

    const hasAmenities = computed(() => {
      return (
        props.room.wifi ||
        props.room.pool ||
        props.room.hotTub ||
        props.room.cableTV ||
        props.room.elevator ||
        props.room.heating
      );
    });

    const formatPrice = (val) => {
      if (!val && val !== 0) return "Liên hệ";
      return Number(val).toLocaleString("vi-VN");
    };

    return {
      roomId,
      handleClickRoom,
      imageUnavailable,
      handleImageError,
      hasAmenities,
      formatPrice,
    };
  },
};
</script>

<style scoped lang="scss" src="../../assets/css/room-list-items.scss"></style>

<template>
  <div id="wrapper" class="luxury-rooms-page">
    <div class="container margin-top-40 margin-bottom-60">
      <!-- Tiêu đề trang phong cách Modern Luxury -->
      <div class="row">
        <div class="col-md-12">
          <div class="luxury-rooms-header">
            <span class="luxury-header-eyebrow">Trải nghiệm lưu trú</span>
            <h1 class="luxury-header-title">Khám phá phòng khách sạn</h1>
            <div class="luxury-header-divider"></div>
            <p class="luxury-header-desc">
              Tìm không gian phù hợp cho hành trình và điểm đến của bạn.
            </p>
          </div>
        </div>
      </div>

      <section
        v-if="searchSummary.length"
        class="luxury-search-summary"
        aria-live="polite"
      >
        <h2>Tiêu chí tìm kiếm</h2>
        <p>{{ searchSummary.join(" · ") }}</p>
        <p v-if="hasUnsupportedFilters" class="search-filter-notice">
          Danh sách phòng được lọc theo điểm đến bạn đã chọn. Ngày nhận phòng, ngày trả phòng và số khách hiện chưa được áp dụng để lọc phòng trống.
        </p>
      </section>

      <!-- Thanh tìm kiếm phòng & Bộ lọc hạng phòng -->
      <section class="luxury-filter-section">
        <div class="row">
          <div class="col-md-12">
            <!-- Ô tìm kiếm từ khóa -->
            <div class="luxury-search-box">
              <i class="im im-icon-Magnifying-Glass2 search-icon"></i>
              <input
                type="text"
                placeholder="Tìm kiếm theo tên phòng hoặc mô tả phòng..."
                v-model="keyword"
              />
              <button
                v-if="keyword"
                class="clear-keyword-btn"
                type="button"
                @click="keyword = ''"
              >
                <i class="im im-icon-Close"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      <room-list :keyword="keyword" />
    </div>
  </div>
</template>

<script>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useStore } from "vuex";
import RoomList from "../components/rooms/RoomList.vue";

export default {
  name: "Rooms",
  components: {
    RoomList,
  },

  setup() {
    const store = useStore();
    const route = useRoute();
    const keyword = ref("");

    const queryValue = (value) => (Array.isArray(value) ? value[0] : value);
    const selectedLocationId = computed(
      () =>
        queryValue(route.query.locationId) ||
        queryValue(route.params.locationId) ||
        ""
    );
    const searchCriteria = computed(() => {
      const readDate = (value) => {
        const date = queryValue(value);
        return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
          ? date
          : "";
      };
      const readCount = (value, min, max) => {
        const rawValue = queryValue(value);
        if (rawValue === undefined || rawValue === null || rawValue === "") {
          return null;
        }
        const count = Number(rawValue);
        return Number.isInteger(count) && count >= min && count <= max
          ? count
          : null;
      };

      return {
        locationId: selectedLocationId.value,
        checkIn: readDate(route.query.checkIn),
        checkOut: readDate(route.query.checkOut),
        adults: readCount(route.query.adults, 1, 5),
        children: readCount(route.query.children, 0, 3),
      };
    });
    const roomList = computed(() => store.state.rooms.roomList || []);
    const searchSummary = computed(() => {
      const criteria = searchCriteria.value;
      const location = roomList.value[0] && roomList.value[0].location;
      const locationName =
        location &&
        [location.province, location.name].find(
          (name) => typeof name === "string" && name.trim()
        );
      const summary = [];

      if (criteria.locationId && locationName) {
        summary.push(locationName.trim());
      }
      if (criteria.checkIn) summary.push(`Nhận phòng: ${criteria.checkIn}`);
      if (criteria.checkOut) summary.push(`Trả phòng: ${criteria.checkOut}`);
      if (criteria.adults !== null) {
        summary.push(`${criteria.adults} người lớn`);
      }
      if (criteria.children !== null) {
        summary.push(`${criteria.children} trẻ em`);
      }

      return summary;
    });
    const hasUnsupportedFilters = computed(() => {
      const criteria = searchCriteria.value;
      return Boolean(
        criteria.checkIn ||
          criteria.checkOut ||
          criteria.adults !== null ||
          criteria.children !== null
      );
    });

    watch(
      selectedLocationId,
      (locationId) => {
        keyword.value = "";
        store.dispatch("rooms/getRoomListAction", locationId || undefined);
      },
      { immediate: true }
    );

    return {
      keyword,
      searchSummary,
      hasUnsupportedFilters,
    };
  },
};
</script>

<style scoped lang="scss" src="../assets/css/rooms-page.scss"></style>

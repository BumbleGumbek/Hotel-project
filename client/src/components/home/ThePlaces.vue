<template>
  <section class="luxury-popular-destinations">
    <div class="container">
      <header class="popular-destinations-header">
        <span class="luxury-section-eyebrow">Được yêu thích</span>
        <h2>Những điểm đến nổi bật</h2>
        <div class="luxury-title-divider"></div>
        <p>
          Tìm cảm hứng cho hành trình tiếp theo từ những địa điểm được đánh giá
          cao.
        </p>
      </header>

      <div v-if="isLoading" class="popular-destination-state" role="status">
        Đang tải các điểm đến nổi bật...
      </div>
      <div
        v-else-if="loadError"
        class="popular-destination-state error"
        role="alert"
      >
        {{ loadError }}
      </div>
      <div
        v-else-if="!popularLocations.length"
        class="popular-destination-state"
      >
        Hiện chưa có điểm đến nổi bật.
      </div>
      <div v-else class="popular-destination-grid">
        <router-link
          v-for="location in popularLocations"
          :key="location.id || location._id || location.name"
          :to="{
            name: 'Rooms',
            params: { locationId: location.id || location._id },
          }"
          class="popular-destination-card"
        >
          <div class="destination-image">
            <img
              v-if="location.image"
              :src="location.image"
              :alt="location.name"
              loading="lazy"
            />
            <div class="destination-image-overlay"></div>
            <span v-if="location.valueate" class="destination-score">
              <i class="im im-icon-Star"></i>
              {{ location.valueate }}/10
            </span>
          </div>
          <div class="destination-card-content">
            <span class="destination-province">
              <i class="im im-icon-Location-2"></i>
              {{ location.province || location.country }}
            </span>
            <h3>{{ location.name }}</h3>
            <span class="destination-explore">
              Khám phá phòng khách sạn
              <i class="im im-icon-Right-2"></i>
            </span>
          </div>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script>
import { computed } from "vue";

export default {
  name: "ThePlaces",
  props: {
    locations: {
      type: Array,
      default: () => [],
    },
    isLoading: {
      type: Boolean,
      default: false,
    },
    loadError: {
      type: String,
      default: "",
    },
  },
  setup(props) {
    const popularLocations = computed(() =>
      props.locations
        .filter((location) => location.id || location._id)
        .slice()
        .sort(
          (first, second) =>
            (Number(second.valueate) || 0) - (Number(first.valueate) || 0)
        )
        .slice(0, 6)
    );

    return {
      popularLocations,
    };
  },
};
</script>

<style scoped lang="scss" src="../../assets/css/the-places.scss"></style>

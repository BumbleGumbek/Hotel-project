<template>
  <section class="luxury-destination-categories">
    <div class="container">
      <header class="destination-categories-header">
        <span class="luxury-section-eyebrow">Khám phá điểm đến</span>
        <h2 class="luxury-section-title">Tìm cảm hứng theo khu vực</h2>
        <div class="luxury-title-divider"></div>
        <p>
          Khám phá những địa điểm lưu trú theo từng tỉnh thành và chọn nơi bắt
          đầu hành trình.
        </p>
      </header>

      <div v-if="isLoading" class="destination-category-state" role="status">
        Đang tải danh sách điểm đến...
      </div>
      <div
        v-else-if="loadError"
        class="destination-category-state error"
        role="alert"
      >
        {{ loadError }}
      </div>
      <div
        v-else-if="!groupedLocations.length"
        class="destination-category-state"
      >
        Hiện chưa có địa điểm để khám phá.
      </div>
      <div v-else class="destination-category-grid">
        <article
          v-for="group in groupedLocations"
          :key="group.name"
          class="destination-category-card"
        >
          <div class="destination-category-icon">
            <i class="im im-icon-Map-Marker"></i>
          </div>
          <div class="destination-category-content">
            <h3>{{ group.name }}</h3>
            <span>{{ group.locations.length }} điểm đến</span>
            <ul>
              <li
                v-for="location in group.locations"
                :key="location.id || location._id || location.name"
              >
                <router-link
                  v-if="location.id || location._id"
                  :to="{
                    name: 'Rooms',
                    params: { locationId: location.id || location._id },
                  }"
                >
                  {{ location.name }}
                  <i class="im im-icon-Right-2"></i>
                </router-link>
                <span v-else>{{ location.name }}</span>
              </li>
            </ul>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script>
import { computed } from "vue";

export default {
  name: "TheCategories",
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
    const groupedLocations = computed(() => {
      const groups = new Map();
      props.locations.forEach((location) => {
        const name = location.province || location.country || "Điểm đến khác";
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(location);
      });

      return Array.from(groups, ([name, locations]) => ({ name, locations }));
    });

    return {
      groupedLocations,
    };
  },
};
</script>

<style scoped lang="scss" src="../../assets/css/the-categories.scss"></style>

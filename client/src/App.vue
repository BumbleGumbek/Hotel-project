<template>
  <the-header v-if="!isAdminRoute"></the-header>
  <router-view />
  <the-footer v-if="!isAdminRoute"></the-footer>
</template>

<script>
import { computed } from "vue";
import { useRoute } from "vue-router";
import TheHeader from "./components/common/TheHeader.vue";
import TheFooter from "./components/common/TheFooter.vue";

export default {
  components: {
    TheHeader,
    TheFooter,
  },
  setup() {
    const route = useRoute();
    const isAdminRoute = computed(() =>
      route.matched.some((record) => record.meta.adminArea)
    );

    return { isAdminRoute };
  },
};
</script>

<style lang="scss"></style>

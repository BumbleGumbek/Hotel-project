<template>
  <div class="admin-app">
    <TheHeader />
    <div class="admin-layout">
      <TheSideBar />
      <main class="admin-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script>
import TheHeader from "./components/TheHeader.vue";
import TheSideBar from "./components/TheSideBar.vue";

export default {
  name: "AdminLayout",
  components: {
    TheHeader,
    TheSideBar,
  },
};
</script>

<style src="./styles/admin-layout.css"></style>

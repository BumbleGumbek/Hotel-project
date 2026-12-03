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

<style>
.admin-app {
  font-family: Arial, sans-serif;
  color: #1f2937;
  background: #f3f5f9;
  font-size: 16px;
  line-height: normal;
  min-height: 100vh;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

.admin-app h1,
.admin-app h2,
.admin-app h3,
.admin-app h4,
.admin-app h5,
.admin-app h6 {
  color: inherit;
  font-family: inherit;
  font-weight: 700;
  line-height: normal;
}

.admin-app p {
  line-height: normal;
}

.admin-app .page-header {
  margin-top: 0;
  padding: 0;
  border-bottom: 0;
}

.admin-app * {
  box-sizing: border-box;
}

.admin-app button {
  margin: 0;
}

.admin-app input,
.admin-app select,
.admin-app textarea {
  height: auto;
  margin: 0;
  line-height: normal;
  max-width: 100%;
}

.admin-app textarea {
  min-width: 0;
}

.admin-app button:focus-visible {
  outline: 3px solid rgba(179, 142, 68, 0.35) !important;
  outline-offset: 2px;
}

.admin-app .admin-layout {
  display: flex;
  min-height: calc(100vh - 64px);
}

.admin-app .admin-content {
  flex: 1;
  min-width: 0;
  padding: 32px;
}

@media (max-width: 640px) {
  .admin-app .admin-layout {
    flex-direction: column;
  }

  .admin-app .admin-content {
    padding: 24px 16px;
  }
}
</style>

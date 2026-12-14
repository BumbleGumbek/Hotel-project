<template>
  <aside class="admin-sidebar" aria-label="Điều hướng quản trị">
    <nav>
      <router-link
        v-for="item in items"
        :key="item.to"
        class="nav-link"
        :to="item.to"
      >
        {{ item.label }}
      </router-link>
    </nav>
  </aside>
</template>

<script>
export default {
  name: "TheSideBar",
  data() {
    return {
      items: [
        { label: "Tổng quan", to: "/admin" },
        { label: "Quản lý phòng", to: "/admin/rooms" },
        { label: "Quản lý địa điểm", to: "/admin/locations" },
        { label: "Quản lý người dùng", to: "/admin/users" },
        { label: "Quản lý đặt phòng", to: "/admin/bookings" },
      ],
    };
  },
};
</script>

<style scoped src="../styles/sidebar.css"></style>

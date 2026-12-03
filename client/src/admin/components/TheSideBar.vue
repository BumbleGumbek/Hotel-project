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

<style scoped>
.admin-sidebar {
  flex: 0 0 230px;
  padding: 24px 14px;
  background: #fff;
  border-right: 1px solid #e5e7eb;
}

.admin-sidebar nav {
  display: grid;
  gap: 6px;
}

.nav-link {
  padding: 12px 14px;
  border-radius: 8px;
  color: #475569;
  font-size: 14px;
  text-decoration: none;
}

.nav-link:hover,
.nav-link.router-link-exact-active {
  color: #1d4ed8;
  background: #eff6ff;
}

@media (max-width: 640px) {
  .admin-sidebar {
    flex-basis: auto;
    padding: 12px;
    border-right: 0;
    border-bottom: 1px solid #e5e7eb;
  }

  .admin-sidebar nav {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

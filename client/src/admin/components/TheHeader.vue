<template>
  <header class="admin-header">
    <router-link class="brand" to="/admin">Quản trị khách sạn</router-link>
    <span class="header-label">Khu vực quản trị</span>
  </header>
</template>

<script>
export default {
  name: "TheHeader",
};
</script>

<style scoped>
.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 28px;
  color: #fff;
  background: #172554;
}

.brand {
  color: inherit;
  font-size: 20px;
  font-weight: 700;
  text-decoration: none;
}

.header-label {
  color: #c7d2fe;
  font-size: 14px;
}
</style>

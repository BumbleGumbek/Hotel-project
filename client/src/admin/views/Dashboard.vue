<template>
  <section>
    <p class="eyebrow">QUẢN TRỊ</p>
    <h1>Tổng quan</h1>
    <p class="intro">Chọn một mục để bắt đầu quản lý hệ thống khách sạn.</p>

    <div class="overview-grid">
      <router-link
        v-for="item in sections"
        :key="item.to"
        class="overview-card"
        :to="item.to"
      >
        <h2>{{ item.title }}</h2>
        <span>{{ item.description }}</span>
      </router-link>
    </div>
  </section>
</template>

<script>
export default {
  name: "Dashboard",
  data() {
    return {
      sections: [
        {
          title: "Quản lý phòng",
          description: "Xem và quản lý các phòng khách sạn",
          to: "/admin/rooms",
        },
        {
          title: "Quản lý địa điểm",
          description: "Xem và quản lý các địa điểm",
          to: "/admin/locations",
        },
        {
          title: "Quản lý người dùng",
          description: "Xem và quản lý tài khoản người dùng",
          to: "/admin/users",
        },
        {
          title: "Quản lý đặt phòng",
          description: "Xem và quản lý các đơn đặt phòng",
          to: "/admin/bookings"
        },
      ],
    };
  },
};
</script>

<style scoped src="../styles/dashboard.css"></style>

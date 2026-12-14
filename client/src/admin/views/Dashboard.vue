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

<style scoped>
.eyebrow {
  margin: 0 0 8px;
  color: #2563eb;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

h1 {
  margin: 0;
  font-size: 30px;
}

.intro {
  margin: 10px 0 28px;
  color: #64748b;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 16px;
}

.overview-card {
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  color: inherit;
  background: #fff;
  text-decoration: none;
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.overview-card:hover {
  border-color: #93c5fd;
  transform: translateY(-2px);
}

.overview-card h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

.overview-card span {
  color: #64748b;
  font-size: 14px;
}
</style>

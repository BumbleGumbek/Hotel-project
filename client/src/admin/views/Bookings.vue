
<template>
  <section class="bookings-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">QUẢN LÝ LƯU TRÚ</p>
        <h1>Quản lý đặt phòng</h1>
        <p class="page-description">
          Theo dõi thông tin và tình trạng các lượt đặt phòng.
        </p>
      </div>
    </header>

    <div class="notice-card">
      <div class="notice-icon" aria-hidden="true">!</div>
      <div>
        <h2>Chưa thể hiển thị danh sách đặt phòng</h2>
        <p>
          Backend hiện chưa cung cấp API lấy toàn bộ lượt đặt phòng dành cho
          quản trị viên. Chức năng này sẽ hoạt động khi Backend bổ sung API
          tương ứng.
        </p>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: "Bookings",
};
</script>

<style scoped src="../styles/bookings.css"></style>

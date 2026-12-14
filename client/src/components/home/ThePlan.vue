<template>
  <section class="hotel-plan-section">
    <div class="container">
      <div class="hotel-plan-heading">
        <h3>Lên kế hoạch cho chuyến đi</h3>
        <p>
          Từ việc chọn điểm đến tới đặt phòng khách sạn phù hợp, hành trình của bạn bắt
          đầu thật dễ dàng.
        </p>
      </div>

      <div class="hotel-plan-list">
        <div class="hotel-plan-card">
          <div class="hotel-plan-icon">01</div>
          <h4>Khám phá điểm đến</h4>
          <p>
            Tìm cảm hứng từ những địa điểm du lịch và chọn nơi bạn muốn khám
            phá.
          </p>
          <router-link to="/">Khám phá địa điểm</router-link>
        </div>

        <div class="hotel-plan-card">
          <div class="hotel-plan-icon">02</div>
          <h4>Tìm phòng phù hợp</h4>
          <p>Chọn điểm đến để xem các lựa chọn phòng khách sạn đang có tại khu vực.</p>
          <router-link to="/">Tìm phòng</router-link>
        </div>

        <div class="hotel-plan-card">
          <div class="hotel-plan-icon">03</div>
          <h4>Đặt phòng và sẵn sàng đi</h4>
          <p>
            Xem chi tiết phòng khách sạn, xác nhận thông tin và chuẩn bị cho chuyến
            đi.
          </p>
          <router-link to="/rooms">Xem phòng khách sạn</router-link>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import "@/assets/css/home-plan.css";

export default {};
</script>

<template>
  <div class="hotel-contact-page">
    <section class="hotel-contact-heading">
      <div class="container">
        <span class="hotel-contact-label">LIÊN HỆ</span>
        <h1>Liên hệ với chúng tôi</h1>
        <p>
          Chức năng gửi yêu cầu liên hệ trực tuyến hiện đang được hoàn thiện. Nội dung bạn nhập trên biểu mẫu này tạm thời chưa được gửi đi.
        </p>
      </div>
    </section>

    <section class="container hotel-contact-content">
      <div class="hotel-contact-info">
        <span class="hotel-contact-label">HỖ TRỢ KHÁCH HÀNG</span>
        <h2>Chúng tôi có thể hỗ trợ bạn điều gì?</h2>
        <p>
          StayFinder hiện chưa hỗ trợ tiếp nhận và lưu trữ lời nhắn trực tuyến. Bạn vẫn có thể xem trước biểu mẫu bên cạnh; tính năng gửi yêu cầu sẽ được mở khi hoàn tất kết nối.
        </p>
      </div>

      <div class="hotel-contact-form">
        <h2>Gửi lời nhắn</h2>

        <form @submit.prevent="handleSubmit">
          <div class="hotel-contact-field">
            <label for="contact-name">Họ và tên</label>
            <input
              id="contact-name"
              v-model.trim="form.name"
              type="text"
              placeholder="Nhập họ và tên"
              required
              minlength="2"
              maxlength="100"
            />
          </div>

          <div class="hotel-contact-field">
            <label for="contact-email">Email</label>
            <input
              id="contact-email"
              v-model.trim="form.email"
              type="email"
              placeholder="Nhập địa chỉ email"
              required
              maxlength="254"
            />
          </div>

          <div class="hotel-contact-field">
            <label for="contact-subject">Tiêu đề</label>
            <input
              id="contact-subject"
              v-model.trim="form.subject"
              type="text"
              placeholder="Bạn cần hỗ trợ về vấn đề gì?"
              required
              minlength="3"
              maxlength="120"
            />
          </div>

          <div class="hotel-contact-field">
            <label for="contact-message">Nội dung</label>
            <textarea
              id="contact-message"
              v-model.trim="form.message"
              rows="5"
              placeholder="Nhập nội dung lời nhắn..."
              required
              minlength="10"
              maxlength="2000"
            ></textarea>
          </div>

          <p
            v-if="notice"
            class="hotel-contact-notice"
            role="status"
            aria-live="polite"
          >
            {{ notice }}
          </p>

          <button type="submit" class="hotel-contact-submit">
            Gửi lời nhắn
          </button>
        </form>
      </div>
    </section>
  </div>
</template>

<script>
import "@/assets/css/contact.css";
import { reactive, ref } from "vue";

export default {
  setup() {
    const form = reactive({
      name: "",
      email: "",
      subject: "",
      message: "",
    });

    const notice = ref("");

    const handleSubmit = () => {
      notice.value =
        "Biểu mẫu chưa được kết nối. Thông tin bạn nhập chưa được gửi đi hoặc lưu lại.";
    };

    return {
      form,
      notice,
      handleSubmit,
    };
  },
};
</script>

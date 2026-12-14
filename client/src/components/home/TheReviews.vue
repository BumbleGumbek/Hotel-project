<template>
  <section class="luxury-featured-reviews">
    <div class="container">
      <header class="featured-reviews-header">
        <span class="luxury-section-eyebrow">Trải nghiệm từ cộng đồng</span>
        <h2>Đánh giá nổi bật</h2>
        <div class="luxury-title-divider"></div>
        <p>
          Chia sẻ thực tế từ những người đã lưu trú tại các điểm đến của chúng
          tôi.
        </p>
      </header>

      <div v-if="isLoading" class="featured-reviews-state" role="status">
        Đang tải đánh giá...
      </div>
      <div
        v-else-if="loadError"
        class="featured-reviews-state error"
        role="alert"
      >
        {{ loadError }}
      </div>
      <div v-else-if="!reviews.length" class="featured-reviews-state">
        Chưa có đánh giá để hiển thị.
      </div>
      <div v-else class="featured-reviews-grid">
        <article
          v-for="review in reviews"
          :key="review.id || review._id"
          class="featured-review-card"
        >
          <div class="review-quote-mark">“</div>
          <p class="review-content">{{ review.content }}</p>
          <div class="review-divider"></div>
          <div class="review-author">
            <img
              v-if="review.user && review.user.avatar"
              :src="review.user.avatar"
              :alt="review.user.name || 'Khách lưu trú'"
              loading="lazy"
            />
            <div class="review-author-details">
              <strong>{{
                review.user && review.user.name
                  ? review.user.name
                  : "Khách lưu trú"
              }}</strong>
              <span>{{
                review.room && review.room.name
                  ? review.room.name
                  : "Địa điểm lưu trú"
              }}</span>
            </div>
            <time
              v-if="formatDate(review.createdAt)"
              :datetime="review.createdAt"
            >
              {{ formatDate(review.createdAt) }}
            </time>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script>
import { onMounted, ref } from "vue";
import axiosAPI from "../../api";

export default {
  name: "TheReviews",
  setup() {
    const reviews = ref([]);
    const isLoading = ref(true);
    const loadError = ref("");

    const formatDate = (dateValue) => {
      if (!dateValue) return "";
      const date = new Date(dateValue);
      if (Number.isNaN(date.getTime())) return "";
      return date.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "long",
      });
    };

    onMounted(async () => {
      try {
        const rooms = await axiosAPI.get("/api/rooms");
        if (!Array.isArray(rooms)) {
          throw new TypeError("API phòng không trả về danh sách hợp lệ.");
        }

        const roomList = rooms.filter((room) => room.id || room._id);
        let failedReviewRequestCount = 0;
        const reviewsByRoom = await Promise.all(
          roomList.map((room) =>
            axiosAPI
              .get(`/api/reviews/byRoom?roomId=${room.id || room._id}`)
              .catch((error) => {
                failedReviewRequestCount += 1;
                console.error(
                  `Lỗi tải đánh giá phòng ${room.id || room._id}:`,
                  error
                );
                return null;
              })
          )
        );

        const loadedReviews = reviewsByRoom
          .filter(Array.isArray)
          .flat()
          .filter((review) => review && review.content);

        if (failedReviewRequestCount > 0 && loadedReviews.length === 0) {
          loadError.value = "Chưa thể tải đánh giá. Vui lòng thử lại sau.";
          return;
        }

        reviews.value = loadedReviews
          .sort(
            (first, second) =>
              new Date(second.createdAt).getTime() -
              new Date(first.createdAt).getTime()
          )
          .slice(0, 3);
      } catch {
        loadError.value = "Chưa thể tải đánh giá. Vui lòng thử lại sau.";
      } finally {
        isLoading.value = false;
      }
    });

    return {
      reviews,
      isLoading,
      loadError,
      formatDate,
    };
  },
};
</script>

<style scoped lang="scss" src="../../assets/css/the-reviews.scss"></style>

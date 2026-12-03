<template>
  <div id="wrapper" class="luxury-room-detail-page">
    <div class="container luxury-detail-container">
      <!-- Breadcrumbs -->
      <nav class="luxury-breadcrumbs">
        <router-link to="/">Trang chủ</router-link>
        <span class="breadcrumb-separator"><i class="im im-icon-Right-2"></i></span>
        <router-link to="/rooms">Danh sách phòng</router-link>
        <span class="breadcrumb-separator"><i class="im im-icon-Right-2"></i></span>
        <span class="current">{{ hasRoomData ? roomDetail.name : "Chi tiết phòng" }}</span>
      </nav>

      <!-- Trạng thái 1: Đang tải dữ liệu -->
      <section v-if="isLoading" class="luxury-detail-state-card">
        <div class="state-icon-spinner">
          <i class="im im-icon-Loading-3"></i>
        </div>
        <h3 class="state-title">Đang tải thông tin phòng nghỉ...</h3>
        <p class="state-desc">Vui lòng chờ trong giây lát trong khi chúng tôi chuẩn bị thông tin phòng cho quý khách.</p>
      </section>

      <!-- Trạng thái 2: Lỗi API hoặc không tìm thấy phòng (Không render khung đặt phòng / thông tin giả) -->
      <section v-else-if="loadError || !hasRoomData" class="luxury-detail-state-card error-state">
        <div class="state-icon-wrapper">
          <i class="im im-icon-Information"></i>
        </div>
        <h3 class="state-title">Không tìm thấy thông tin phòng nghỉ</h3>
        <p class="state-desc">
          {{ loadError || "Phòng nghỉ quý khách yêu cầu hiện không tồn tại hoặc đã thay đổi trên hệ thống." }}
        </p>
        <div class="state-actions">
          <router-link to="/rooms" class="state-action-btn primary">
            <i class="im im-icon-Left-2"></i>
            <span>Xem danh sách phòng khác</span>
          </router-link>
          <router-link to="/" class="state-action-btn secondary">
            <span>Trở về trang chủ</span>
          </router-link>
        </div>
      </section>

      <!-- Trạng thái 3: Đã có dữ liệu phòng hợp lệ từ API -->
      <div v-else class="luxury-detail-content-wrapper">
        <!-- Room Header -->
        <header class="luxury-detail-header">
          <div class="luxury-detail-header-left">
            <h1 class="luxury-detail-title">
              {{ roomDetail.name }}
            </h1>
            <div v-if="roomAddress" class="luxury-detail-location">
              <i class="im im-icon-Location-2"></i>
              <span>{{ roomAddress }}</span>
            </div>
          </div>

          <div class="luxury-detail-header-price">
            <span class="price-from">Giá phòng</span>
            <span class="price-val">{{ formatPrice(roomDetail.price) }}</span>
            <span class="price-unit">VNĐ / đêm</span>
          </div>
        </header>

        <!-- A. Gallery Hình ảnh lớn & Thumbnail phụ -->
        <section
          v-if="galleryImages.length"
          class="luxury-gallery-container"
          :class="{ 'single-image': galleryImages.length === 1 }"
        >
          <div class="luxury-gallery-main" @click="activeMainImage = galleryImages[0]">
            <img
              :src="activeMainImage || galleryImages[0]"
              :alt="roomDetail.name"
              loading="lazy"
              @error="handleImageError"
            />
            <span class="main-image-tag">Không gian phòng</span>
          </div>

          <div class="luxury-gallery-thumbs" v-if="galleryImages.length > 1">
            <div
              class="luxury-gallery-thumb"
              @click="activeMainImage = galleryImages[1]"
            >
              <img :src="galleryImages[1]" :alt="roomDetail.name" loading="lazy" @error="handleImageError" />
              <span class="thumb-tag">Góc thư giãn</span>
            </div>
            <div
              v-if="galleryImages.length > 2"
              class="luxury-gallery-thumb"
              @click="activeMainImage = galleryImages[2]"
            >
              <img :src="galleryImages[2]" :alt="roomDetail.name" loading="lazy" @error="handleImageError" />
              <span class="thumb-tag">Phòng tắm</span>
            </div>
          </div>
        </section>

        <!-- Bố cục 2 cột chính -->
        <div class="luxury-main-layout">
          <!-- Cột trái: Thông tin phòng & Tiện nghi -->
          <main class="luxury-content-left">
            <!-- B. Thông tin phòng -->
            <article class="luxury-section-card">
              <h2 class="luxury-section-heading">
                <i class="im im-icon-Hotel"></i>
                <span>Tổng quan phòng nghỉ</span>
              </h2>

              <!-- Thông số thực tế từ API nếu có -->
              <div v-if="hasQuickSpecs" class="luxury-quick-specs">
                <div v-if="isDisplayableRoomCount(roomDetail.guests)" class="luxury-spec-item">
                  <div class="spec-icon">
                    <i class="im im-icon-Male-2"></i>
                  </div>
                  <div>
                    <span class="spec-label">Sức chứa</span>
                    <span class="spec-val">{{ roomDetail.guests }} khách</span>
                  </div>
                </div>

                <div v-if="isDisplayableRoomCount(roomDetail.bedRoom)" class="luxury-spec-item">
                  <div class="spec-icon">
                    <i class="im im-icon-Sleeping"></i>
                  </div>
                  <div>
                    <span class="spec-label">Phòng ngủ</span>
                    <span class="spec-val">{{ roomDetail.bedRoom }} phòng</span>
                  </div>
                </div>

                <div v-if="isDisplayableRoomCount(roomDetail.bath)" class="luxury-spec-item">
                  <div class="spec-icon">
                    <i class="im im-icon-Bathtub"></i>
                  </div>
                  <div>
                    <span class="spec-label">Phòng tắm</span>
                    <span class="spec-val">{{ roomDetail.bath }} phòng</span>
                  </div>
                </div>
              </div>

              <!-- Mô tả phòng từ API -->
              <p
                v-if="isDisplayableText(roomDetail.description)"
                class="luxury-room-desc-text"
              >
                {{ roomDetail.description }}
              </p>
            </article>

            <!-- C. Tiện nghi thực tế từ API (chỉ hiển thị nếu API trả về true) -->
            <article v-if="hasAmenities" class="luxury-section-card">
              <h2 class="luxury-section-heading">
                <i class="im im-icon-Star"></i>
                <span>Tiện nghi phòng</span>
              </h2>

              <div class="luxury-amenities-list">
                <div v-if="isAmenityAvailable(roomDetail.wifi)" class="luxury-amenity-pill">
                  <i class="im im-icon-Wifi"></i>
                  <span>Internet không dây (Wifi tốc độ cao)</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.pool)" class="luxury-amenity-pill">
                  <i class="im im-icon-Swimming"></i>
                  <span>Hồ bơi</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.hotTub)" class="luxury-amenity-pill">
                  <i class="im im-icon-Bathtub"></i>
                  <span>Bồn tắm nước nóng</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.cableTV)" class="luxury-amenity-pill">
                  <i class="im im-icon-Old-TV"></i>
                  <span>Truyền hình cáp</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.elevator)" class="luxury-amenity-pill">
                  <i class="im im-icon-Building"></i>
                  <span>Thang máy trong tòa nhà</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.heating)" class="luxury-amenity-pill">
                  <i class="im im-icon-Sun"></i>
                  <span>Hệ thống sưởi ấm</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.indoorFireplace)" class="luxury-amenity-pill">
                  <i class="im im-icon-Fire-Flame"></i>
                  <span>Lò sưởi trong nhà</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.dryer)" class="luxury-amenity-pill">
                  <i class="im im-icon-Hair"></i>
                  <span>Máy sấy</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.gym)" class="luxury-amenity-pill">
                  <i class="im im-icon-Dumbbell"></i>
                  <span>Phòng tập thể dục</span>
                </div>
                <div v-if="isAmenityAvailable(roomDetail.kitchen)" class="luxury-amenity-pill">
                  <i class="im im-icon-Home"></i>
                  <span>Nhà bếp</span>
                </div>
              </div>
            </article>

            <section class="luxury-section-card luxury-room-reviews">
              <h2 class="luxury-section-heading">
                <i class="im im-icon-Star"></i>
                <span>Đánh giá của khách</span>
              </h2>

              <div
                v-if="deleteReviewSuccess"
                class="luxury-reviews-state"
                style="color: #1b633f; background: #eaf8ef; border-color: #a8dfbc; margin-bottom: 14px;"
                role="status"
              >
                <i class="im im-icon-Checked-User" style="margin-right: 6px;"></i>
                {{ deleteReviewSuccess }}
              </div>
              <div
                v-if="deleteReviewError"
                class="luxury-reviews-state error"
                style="margin-bottom: 14px;"
                role="alert"
              >
                <i class="im im-icon-Information" style="margin-right: 6px;"></i>
                {{ deleteReviewError }}
              </div>

              <p v-if="isLoadingReviews" class="luxury-reviews-state" role="status">
                Đang tải đánh giá...
              </p>
              <p
                v-else-if="reviewsError"
                class="luxury-reviews-state error"
                role="alert"
              >
                {{ reviewsError }}
              </p>
              <p v-else-if="!reviews.length" class="luxury-reviews-state">
                Phòng này chưa có đánh giá.
              </p>
              <div v-else class="luxury-reviews-list">
                <article
                  v-for="(review, index) in reviews"
                  :key="review.id || review._id || `${review.roomId}-${index}`"
                  class="luxury-review-item"
                >
                  <div
                    style="display: flex; justify-content: space-between; align-items: center; gap: 12px;"
                  >
                    <div
                      v-if="review.user && (review.user.avatar || review.user.name)"
                      class="luxury-review-author"
                    >
                      <img
                        v-if="review.user.avatar"
                        :src="review.user.avatar"
                        :alt="review.user.name || ''"
                        loading="lazy"
                      />
                      <strong v-if="review.user.name">{{ review.user.name }}</strong>
                    </div>
                    <button
                      v-if="canDeleteReview(review)"
                      type="button"
                      :disabled="deletingReviewId === (review.id || review._id)"
                      @click="handleDeleteReview(review.id || review._id)"
                      style="margin-left: auto; padding: 4px 10px; font-size: 12px; font-weight: 600; color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; cursor: pointer;"
                    >
                      {{
                        deletingReviewId === (review.id || review._id)
                          ? "Đang xóa..."
                          : "Xóa"
                      }}
                    </button>
                  </div>
                  <p v-if="review.content" class="luxury-review-content">
                    {{ review.content }}
                  </p>
                </article>
              </div>

              <!-- Khu vực viết và gửi đánh giá mới -->
              <div class="luxury-review-form-wrap" style="margin-top: 24px; padding-top: 20px; border-top: 1px solid rgba(223, 186, 115, 0.25);">
                <h3 style="font-size: 16px; font-weight: 600; color: #1c1917; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                  <i class="im im-icon-Pen-2" style="color: #bfa15f;"></i>
                  <span>Viết đánh giá của bạn</span>
                </h3>

                <div v-if="submitReviewSuccess" class="luxury-reviews-state" style="color: #1b633f; background: #eaf8ef; border-color: #a8dfbc; margin-bottom: 14px;" role="status">
                  <i class="im im-icon-Checked-User" style="margin-right: 6px;"></i>
                  {{ submitReviewSuccess }}
                </div>

                <div v-if="submitReviewError" class="luxury-reviews-state error" style="margin-bottom: 14px;" role="alert">
                  <i class="im im-icon-Information" style="margin-right: 6px;"></i>
                  {{ submitReviewError }}
                </div>

                <form @submit.prevent="handleSubmitReview">
                  <textarea
                    v-model="newReviewContent"
                    placeholder="Chia sẻ trải nghiệm nghỉ dưỡng và cảm nhận thực tế của quý khách về phòng này..."
                    rows="3"
                    style="width: 100%; box-sizing: border-box; padding: 12px 14px; border: 1px solid rgba(223, 186, 115, 0.4); border-radius: 8px; font-family: inherit; font-size: 14px; line-height: 1.6; resize: vertical; outline: none; background: #faf8f5; color: #2b2520;"
                    :disabled="isSubmittingReview"
                  ></textarea>

                  <div style="margin-top: 12px; display: flex; justify-content: flex-end;">
                    <button
                      type="submit"
                      class="luxury-book-btn"
                      style="display: inline-flex; align-items: center; gap: 8px; padding: 10px 22px; font-size: 14px; font-weight: 600; cursor: pointer; border-radius: 8px; border: none; background: #1c1917; color: #fbf7ee;"
                      :disabled="isSubmittingReview"
                    >
                      <i :class="isSubmittingReview ? 'im im-icon-Loading-3' : 'im im-icon-Right-2'"></i>
                      <span>{{ isSubmittingReview ? "Đang gửi đánh giá..." : "Gửi đánh giá" }}</span>
                    </button>
                  </div>
                </form>
              </div>
            </section>
          </main>

          <!-- Cột phải: Khung đặt phòng & Hỗ trợ lễ tân -->
          <aside class="luxury-sticky-sidebar">
            <!-- E. Khung đặt phòng -->
            <div
              v-if="hasRoomData && !isLoading && !loadError"
              id="booking-widget-anchor"
              class="luxury-booking-card"
            >
              <div class="luxury-booking-price-header">
                <div>
                  <span class="main-price">{{ formatPrice(roomDetail.price) }}</span>
                  <span class="price-suffix">VNĐ / đêm</span>
                </div>
              </div>

              <div class="luxury-booking-form">
                <div v-if="maxGuestsOptions.length" class="luxury-form-group">
                  <label>Số lượng khách dự kiến</label>
                  <div class="select-input-wrap">
                    <select v-model="selectedGuests">
                      <option
                        v-for="g in maxGuestsOptions"
                        :key="g"
                        :value="g"
                      >
                        {{ g }} khách
                      </option>
                    </select>
                  </div>
                </div>

                <router-link
                  :to="{ name: 'Booking', params: { roomId } }"
                  class="luxury-booking-btn"
                >
                  <span>Đặt phòng ngay</span>
                  <i class="im im-icon-Right-2"></i>
                </router-link>

              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>

    <!-- Mobile Sticky Footer Bar (chỉ hiển thị khi có dữ liệu phòng) -->
    <div v-if="hasRoomData && !isLoading && !loadError" class="luxury-mobile-booking-bar">
      <div class="luxury-mobile-booking-bar-inner">
        <div class="luxury-mobile-price">
          <span class="mobile-price-val">{{ formatPrice(roomDetail.price) }}</span>
          <span class="mobile-price-unit">VNĐ / đêm</span>
        </div>
        <router-link
          :to="{ name: 'Booking', params: { roomId } }"
          class="luxury-mobile-btn"
        >
          <span>Đặt phòng</span>
          <i class="im im-icon-Right-2"></i>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useStore } from "vuex";
import axiosAPI from "../api";
import { getRoomDetailAPI } from "../api/rooms";

export default {
  name: "RoomDetail",

  setup() {
    const route = useRoute();
    const store = useStore();

    const activeMainImage = ref("");
    const selectedGuests = ref(1);
    const isLoading = ref(false);
    const loadError = ref("");
    const reviews = ref([]);
    const isLoadingReviews = ref(false);
    const reviewsError = ref("");
    let roomRequestId = 0;
    let reviewsRequestId = 0;

    // Quản lý trạng thái viết và gửi đánh giá
    const newReviewContent = ref("");
    const isSubmittingReview = ref(false);
    const submitReviewError = ref("");
    const submitReviewSuccess = ref("");

    // Quản lý trạng thái xóa đánh giá cá nhân
    const deletingReviewId = ref(null);
    const deleteReviewError = ref("");
    const deleteReviewSuccess = ref("");

    const isDisplayableText = (value) =>
      typeof value === "string" && value.trim().length > 0;
    const toFiniteNumber = (value) => {
      if (typeof value !== "number" && typeof value !== "string") return null;
      if (typeof value === "string" && value.trim() === "") return null;

      const number = Number(value);
      return Number.isFinite(number) ? number : null;
    };
    const isDisplayableRoomCount = (value) => {
      const count = toFiniteNumber(value);
      return count !== null && Number.isInteger(count) && count > 0;
    };
    const isAmenityAvailable = (value) => value === true;

    const currentUserId = computed(() => {
      const user =
        store.state.auth.userLogin && store.state.auth.userLogin.user;
      const id = user && (user.id ?? user._id);
      return id !== undefined && id !== null && String(id).trim() !== ""
        ? String(id).trim()
        : null;
    });

    const canDeleteReview = (review) => {
      if (!review || !currentUserId.value) return false;
      const reviewId = review.id ?? review._id;
      if (reviewId === undefined || reviewId === null) return false;
      const ownerId =
        review.userId ??
        (review.user && (review.user.id ?? review.user._id));
      if (ownerId === undefined || ownerId === null) return false;
      return String(ownerId) === currentUserId.value;
    };

    const handleDeleteReview = async (reviewId) => {
      if (!reviewId || deletingReviewId.value !== null) return;

      deleteReviewError.value = "";
      deleteReviewSuccess.value = "";

      const userLogin = store.state.auth.userLogin;
      const hasToken =
        userLogin &&
        typeof userLogin.token === "string" &&
        userLogin.token.trim().length > 0;

      if (!hasToken) {
        deleteReviewError.value =
          "Quý khách vui lòng đăng nhập lại để xóa đánh giá.";
        return;
      }

      const targetReviewId = Number(reviewId);
      if (!targetReviewId || isNaN(targetReviewId)) {
        deleteReviewError.value = "Mã đánh giá không hợp lệ.";
        return;
      }

      deletingReviewId.value = reviewId;

      try {
        await axiosAPI.delete(`/api/reviews/${targetReviewId}`);
        deleteReviewSuccess.value = "Xóa đánh giá thành công!";
        await fetchReviews(route.params.roomId);
      } catch (error) {
        console.error("Lỗi xóa đánh giá:", error);
        const status = error.response && error.response.status;
        if (status === 401) {
          deleteReviewError.value =
            "Phiên đăng nhập đã hết hạn. Quý khách vui lòng đăng nhập lại để tiếp tục.";
        } else if (status === 403) {
          deleteReviewError.value =
            "Quý khách không có quyền xóa bình luận của người khác.";
        } else {
          deleteReviewError.value =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            "Không thể xóa đánh giá lúc này. Quý khách vui lòng thử lại sau.";
        }
      } finally {
        deletingReviewId.value = null;
      }
    };

    const fetchReviews = async (routeRoomId) => {
      const requestId = ++reviewsRequestId;
      reviews.value = [];
      reviewsError.value = "";

      if (!routeRoomId) {
        isLoadingReviews.value = false;
        return;
      }

      isLoadingReviews.value = true;

      try {
        const result = await axiosAPI.get(
          `/api/reviews/room/${encodeURIComponent(routeRoomId)}`
        );

        if (requestId !== reviewsRequestId) return;

        const rawList = Array.isArray(result)
          ? result
          : result && Array.isArray(result.data)
          ? result.data
          : [];

        reviews.value = rawList.filter((review) => review && review.content);
      } catch (error) {
        if (requestId !== reviewsRequestId) return;
        console.error("Lỗi lấy đánh giá phòng:", error);
        reviewsError.value = "Không thể tải đánh giá. Vui lòng thử lại sau.";
      } finally {
        if (requestId === reviewsRequestId) {
          isLoadingReviews.value = false;
        }
      }
    };

    const handleSubmitReview = async () => {
      submitReviewError.value = "";
      submitReviewSuccess.value = "";

      // 1. Kiểm tra đăng nhập
      const userLogin = store.state.auth.userLogin;
      const hasToken =
        userLogin &&
        typeof userLogin.token === "string" &&
        userLogin.token.trim().length > 0;

      if (!hasToken) {
        submitReviewError.value =
          "Quý khách vui lòng đăng nhập tài khoản trước khi gửi đánh giá.";
        return;
      }

      // 2. Kiểm tra nội dung rỗng
      const content = newReviewContent.value ? newReviewContent.value.trim() : "";
      if (!content) {
        submitReviewError.value = "Vui lòng nhập nội dung đánh giá của quý khách.";
        return;
      }

      // 3. Chuẩn bị payload
      const targetRoomId = Number(route.params.roomId);
      if (!targetRoomId || isNaN(targetRoomId)) {
        submitReviewError.value = "Mã phòng không hợp lệ.";
        return;
      }

      const payload = {
        roomId: targetRoomId,
        content: content,
      };

      isSubmittingReview.value = true;

      try {
        await axiosAPI.post("/api/reviews", payload);
        submitReviewSuccess.value = "Gửi đánh giá thành công! Cảm ơn quý khách đã đóng góp ý kiến.";
        newReviewContent.value = "";
        // Tải lại danh sách đánh giá
        await fetchReviews(route.params.roomId);
      } catch (error) {
        console.error("Lỗi gửi đánh giá:", error);
        if (error.response && error.response.status === 401) {
          submitReviewError.value =
            "Phiên đăng nhập đã hết hạn. Quý khách vui lòng đăng nhập lại để tiếp tục.";
        } else {
          submitReviewError.value =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            "Không thể gửi đánh giá lúc này. Quý khách vui lòng thử lại sau.";
        }
      } finally {
        isSubmittingReview.value = false;
      }
    };

    const roomDetail = computed(
      () => store.state.rooms.roomDetail || {}
    );
    const roomId = computed(
      () => route.params.roomId || roomDetail.value.id || roomDetail.value._id
    );
    const roomAddress = computed(() => {
      const location = roomDetail.value.location;
      if (
        !location ||
        typeof location !== "object" ||
        Array.isArray(location)
      ) {
        return "";
      }

      return [location.name, location.province, location.country]
        .filter(isDisplayableText)
        .map((value) => value.trim())
        .join(", ");
    });

    // Kiểm tra xem đã có dữ liệu phòng hợp lệ hay chưa
    const hasRoomData = computed(() => {
      const r = roomDetail.value;
      const responseRoomId = r && (r.id ?? r._id);
      return Boolean(
        r &&
          typeof r === "object" &&
          !Array.isArray(r) &&
          route.params.roomId &&
          responseRoomId !== undefined &&
          responseRoomId !== null &&
          String(responseRoomId) === String(route.params.roomId) &&
          isDisplayableText(r.name)
      );
    });

    // Gọi API mỗi khi roomId thay đổi
    watch(
      () => route.params.roomId,
      async (routeRoomId) => {
        const requestId = ++roomRequestId;
        store.commit("rooms/setRoomDetailMutation", {});
        activeMainImage.value = "";
        loadError.value = "";

        if (!routeRoomId) {
          loadError.value = "Không tìm thấy mã phòng.";
          isLoading.value = false;
          return;
        }

        isLoading.value = true;

        try {
          const result = await getRoomDetailAPI(routeRoomId);
          if (
            requestId !== roomRequestId ||
            String(route.params.roomId) !== String(routeRoomId)
          ) {
            return;
          }

          const resultRoomId = result && (result.id ?? result._id);
          if (
            resultRoomId === undefined ||
            resultRoomId === null ||
            String(resultRoomId) !== String(routeRoomId) ||
            !isDisplayableText(result.name)
          ) {
            loadError.value = "Không tìm thấy thông tin phòng cho mã này.";
            return;
          }

          store.commit("rooms/setRoomDetailMutation", result);
          selectedGuests.value = 1;
        } catch (error) {
          if (requestId !== roomRequestId) return;
          console.error("Lỗi lấy chi tiết phòng:", error);
          loadError.value = "Không thể tải thông tin phòng nghỉ. Quý khách vui lòng thử lại sau.";
        } finally {
          if (requestId === roomRequestId) {
            isLoading.value = false;
          }
        }
      },
      { immediate: true }
    );

    watch(
      () => route.params.roomId,
      async (routeRoomId) => {
        submitReviewError.value = "";
        submitReviewSuccess.value = "";
        deleteReviewError.value = "";
        deleteReviewSuccess.value = "";
        await fetchReviews(routeRoomId);
      },
      { immediate: true }
    );

    // The detail API provides one room image, not a gallery of separate photos.
    const galleryImages = computed(() => {
      const apiImage = roomDetail.value.image;
      return isDisplayableText(apiImage) ? [apiImage] : [];
    });

    watch(
      galleryImages,
      (images) => {
        if (images && images.length > 0) {
          activeMainImage.value = images[0] || "";
        }
      },
      { immediate: true }
    );

    const hasQuickSpecs = computed(() => {
      const room = roomDetail.value;
      return (
        isDisplayableRoomCount(room.guests) ||
        isDisplayableRoomCount(room.bedRoom) ||
        isDisplayableRoomCount(room.bath)
      );
    });

    const hasAmenities = computed(() => {
      const room = roomDetail.value;
      return Boolean(
        isAmenityAvailable(room.wifi) ||
        isAmenityAvailable(room.pool) ||
        isAmenityAvailable(room.hotTub) ||
        isAmenityAvailable(room.cableTV) ||
        isAmenityAvailable(room.elevator) ||
        isAmenityAvailable(room.heating) ||
        isAmenityAvailable(room.indoorFireplace) ||
        isAmenityAvailable(room.dryer) ||
        isAmenityAvailable(room.gym) ||
        isAmenityAvailable(room.kitchen)
      );
    });

    const maxGuestsOptions = computed(() => {
      const max = toFiniteNumber(roomDetail.value.guests);
      if (
        max === null ||
        !Number.isSafeInteger(max) ||
        max < 1
      ) {
        return [];
      }
      return Array.from(
        { length: max },
        (_, index) => index + 1
      );
    });

    const formatPrice = (value) => {
      const price = toFiniteNumber(value);
      return price === null ? "Liên hệ" : price.toLocaleString("vi-VN");
    };

    const handleImageError = (event) => {
      if (event && event.target && event.target.style) {
        event.target.style.display = "none";
      }
    };

    return {
      roomDetail,
      roomId,
      roomAddress,
      hasRoomData,
      galleryImages,
      activeMainImage,
      hasQuickSpecs,
      hasAmenities,
      isDisplayableText,
      isDisplayableRoomCount,
      isAmenityAvailable,
      maxGuestsOptions,
      selectedGuests,
      isLoading,
      loadError,
      reviews,
      isLoadingReviews,
      reviewsError,
      newReviewContent,
      isSubmittingReview,
      submitReviewError,
      submitReviewSuccess,
      handleSubmitReview,
      deletingReviewId,
      deleteReviewError,
      deleteReviewSuccess,
      canDeleteReview,
      handleDeleteReview,
      formatPrice,
      handleImageError,
    };
  },
};
</script>

<style src="@/assets/css/room-detail-luxury.css"></style>

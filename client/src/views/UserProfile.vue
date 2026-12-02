<template>
  <div v-if="isProfileAuthorized" id="wrapper" class="luxury-profile-page">
    <div class="container luxury-profile-container">
      <!-- Breadcrumbs -->
      <nav class="luxury-profile-breadcrumbs">
        <router-link to="/">Trang chủ</router-link>
        <span class="separator"><i class="im im-icon-Right-2"></i></span>
        <span class="current">Tài khoản khách hàng</span>
      </nav>

      <!-- Welcome Banner -->
      <section class="luxury-profile-banner">
        <div class="luxury-profile-banner-left">
          <div class="luxury-profile-avatar-wrap">
            <i class="im im-icon-User"></i>
          </div>
          <div class="luxury-profile-banner-text">
            <span class="welcome-eyebrow">Trải nghiệm nghỉ dưỡng</span>
            <h1>Xin chào, {{ currentCustomer.name || "Quý khách" }}</h1>
            <p>Quản lý thông tin cá nhân và lịch sử đặt phòng tại khách sạn.</p>
          </div>
        </div>

        <div class="luxury-profile-banner-right">
          <span class="luxury-profile-badge">
            <i class="im im-icon-Diamond"></i>
            <span>Khách hàng thân thiết</span>
          </span>
        </div>
      </section>

      <!-- Main Layout: 2 Columns -->
      <div class="luxury-profile-layout">
        <!-- Cột trái: Thông tin tài khoản khách hàng -->
        <aside class="luxury-profile-sidebar">
          <div class="luxury-profile-card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
              <h2 class="luxury-profile-card-title" style="margin-bottom: 0;">
                <i class="im im-icon-Profile"></i>
                <span>Thông tin cá nhân</span>
              </h2>
              <button
                type="button"
                class="button border"
                style="padding: 6px 14px; font-size: 13px; border-radius: 4px; cursor: pointer;"
                @click="toggleEditMode"
              >
                <i :class="isEditing ? 'im im-icon-Close' : 'im im-icon-Edit'"></i>
                {{ isEditing ? "Hủy" : "Chỉnh sửa" }}
              </button>
            </div>

            <!-- Chế độ Xem (Read-only) -->
            <ul v-if="!isEditing" class="luxury-user-info-list">
              <li>
                <span class="info-label">
                  <i class="im im-icon-Male"></i> Họ và tên
                </span>
                <span class="info-val">{{ currentCustomer.name || "Chưa cập nhật" }}</span>
              </li>

              <li>
                <span class="info-label">
                  <i class="im im-icon-Mail"></i> Địa chỉ Email
                </span>
                <span class="info-val">{{ currentCustomer.email || "Chưa cập nhật" }}</span>
              </li>

              <li>
                <span class="info-label">
                  <i class="im im-icon-Phone-3G"></i> Số điện thoại
                </span>
                <span class="info-val">{{ currentCustomer.phone || "Chưa cập nhật" }}</span>
              </li>

              <li>
                <span class="info-label">
                  <i class="im im-icon-Calendar-4"></i> Ngày sinh
                </span>
                <span class="info-val">{{ formatBirthday(currentCustomer.birthday) }}</span>
              </li>

              <li>
                <span class="info-label">
                  <i class="im im-icon-Location-2"></i> Địa chỉ cư trú
                </span>
                <span class="info-val">{{ currentCustomer.address || "Chưa cập nhật" }}</span>
              </li>

              <li v-if="currentCustomer.gender !== undefined">
                <span class="info-label">
                  <i class="im im-icon-Check"></i> Giới tính
                </span>
                <span class="info-val">{{ currentCustomer.gender ? "Nam" : "Nữ" }}</span>
              </li>
            </ul>

            <!-- Chế độ Chỉnh sửa (Form Edit) -->
            <form v-else @submit.prevent="handleUpdateProfile" style="margin-top: 15px;">
              <div v-if="updateSuccessMsg" style="padding: 10px; margin-bottom: 15px; background: #e8f5e9; color: #2e7d32; border-radius: 4px; font-size: 14px;">
                {{ updateSuccessMsg }}
              </div>
              <div v-if="updateErrorMsg" style="padding: 10px; margin-bottom: 15px; background: #ffebee; color: #c62828; border-radius: 4px; font-size: 14px;">
                {{ updateErrorMsg }}
              </div>

              <div style="margin-bottom: 12px;">
                <label style="font-weight: 600; font-size: 13px; display: block; margin-bottom: 4px;">Họ và tên</label>
                <input
                  type="text"
                  v-model="editForm.name"
                  placeholder="Nhập họ và tên"
                  style="width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px;"
                  required
                />
              </div>

              <div style="margin-bottom: 12px;">
                <label style="font-weight: 600; font-size: 13px; display: block; margin-bottom: 4px;">Số điện thoại</label>
                <input
                  type="text"
                  v-model="editForm.phone"
                  placeholder="Nhập số điện thoại"
                  style="width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px;"
                />
              </div>

              <div style="margin-bottom: 12px;">
                <label style="font-weight: 600; font-size: 13px; display: block; margin-bottom: 4px;">Ngày sinh</label>
                <input
                  type="date"
                  v-model="editForm.birthday"
                  style="width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px;"
                />
              </div>

              <div style="margin-bottom: 12px;">
                <label style="font-weight: 600; font-size: 13px; display: block; margin-bottom: 4px;">Giới tính</label>
                <select
                  v-model="editForm.gender"
                  style="width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px;"
                >
                  <option :value="true">Nam</option>
                  <option :value="false">Nữ</option>
                </select>
              </div>

              <div style="margin-bottom: 16px;">
                <label style="font-weight: 600; font-size: 13px; display: block; margin-bottom: 4px;">Địa chỉ cư trú</label>
                <input
                  type="text"
                  v-model="editForm.address"
                  placeholder="Nhập địa chỉ"
                  style="width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px;"
                />
              </div>

              <div style="display: flex; gap: 10px;">
                <button
                  type="submit"
                  class="button"
                  :disabled="isSubmittingUpdate"
                  style="flex: 1; padding: 8px 0; background: #c5a059; color: #fff; border: none; border-radius: 4px; font-weight: 600; cursor: pointer;"
                >
                  <i v-if="isSubmittingUpdate" class="im im-icon-Loading-3"></i>
                  {{ isSubmittingUpdate ? "Đang lưu..." : "Lưu thay đổi" }}
                </button>
                <button
                  type="button"
                  class="button border"
                  style="padding: 8px 16px; border-radius: 4px; cursor: pointer;"
                  @click="toggleEditMode"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </aside>

        <!-- Cột phải: Lịch sử đặt phòng thực tế từ API Ticket -->
        <main class="luxury-history-section">
          <div class="luxury-history-header">
            <h2>
              <i class="im im-icon-Suitcase"></i>
              <span>Lịch sử đặt phòng</span>
            </h2>
            <span
              v-if="!isLoadingBookings && !bookingLoadError"
              class="count-tag"
            >
              Tổng cộng: <strong>{{ roomsByUser.length }}</strong> lượt đặt
            </span>
          </div>

          <div
            v-if="isLoadingBookings"
            class="luxury-history-empty"
            role="status"
          >
            <div class="empty-icon">
              <i class="im im-icon-Loading-3"></i>
            </div>
            <h3>Đang tải lịch sử đặt phòng</h3>
            <p>Vui lòng chờ trong giây lát.</p>
          </div>

          <div
            v-else-if="bookingLoadError"
            class="luxury-history-empty"
            role="alert"
          >
            <div class="empty-icon">
              <i class="im im-icon-Information"></i>
            </div>
            <h3>Không thể tải lịch sử đặt phòng</h3>
            <p>{{ bookingLoadError }}</p>
            <button
              type="button"
              class="luxury-book-now-btn"
              @click="loadBookingHistory(currentUserId)"
            >
              Thử lại
            </button>
          </div>

          <!-- Danh sách phòng đã đặt -->
          <div v-else-if="roomsByUser.length > 0" class="luxury-booking-list">
            <div
              v-for="(booking, index) in roomsByUser"
              :key="booking._id || index"
              class="luxury-booking-item-card"
            >
              <!-- Media ảnh phòng -->
              <div class="luxury-booking-card-media">
                <img
                  v-if="booking.image"
                  :src="booking.image"
                  :alt="booking.name"
                  loading="lazy"
                />
                <div v-else class="luxury-booking-image-empty">
                  Chưa có hình ảnh
                </div>
              </div>

              <!-- Nội dung chi tiết vé đặt -->
              <div class="luxury-booking-card-body">
                <div class="luxury-booking-card-top">
                  <div>
                    <h3 v-if="booking.name" class="luxury-booking-card-title">
                      {{ booking.name }}
                    </h3>
                  </div>

                  <div class="luxury-booking-price-badge">
                    <span class="price-num">
                      {{
                        booking.price !== undefined && booking.price !== null
                          ? formatPrice(booking.price)
                          : "Chưa có giá"
                      }}
                    </span>
                    <span
                      v-if="
                        booking.price !== undefined && booking.price !== null
                      "
                      class="price-sub"
                    >
                      VNĐ / đêm
                    </span>
                  </div>
                </div>

                <!-- Thời gian nhận / trả phòng thực tế từ API -->
                <div class="luxury-booking-dates">
                  <div class="luxury-date-col">
                    <span class="date-label">Nhận phòng</span>
                    <span class="date-val">{{ formatDateTime(booking.checkIn) }}</span>
                  </div>

                  <span class="luxury-date-arrow">
                    <i class="im im-icon-Right-2"></i>
                  </span>

                  <div class="luxury-date-col">
                    <span class="date-label">Trả phòng</span>
                    <span class="date-val">{{ formatDateTime(booking.checkOut) }}</span>
                  </div>
                </div>

                <!-- Footer thông tin và link xem chi tiết phòng -->
                <div class="luxury-booking-card-footer">
                  <span v-if="booking.bookingId" class="luxury-booking-id">
                    Mã đặt phòng:
                    <strong>
                      #{{ String(booking.bookingId).slice(-6).toUpperCase() }}
                    </strong>
                  </span>

                  <router-link
                    v-if="booking.id || booking.roomId"
                    :to="`/room-detail/${booking.id || booking.roomId}`"
                    class="luxury-view-room-link"
                  >
                    <span>Xem lại phòng</span>
                    <i class="im im-icon-Right-2"></i>
                  </router-link>
                </div>
              </div>
            </div>
          </div>

          <!-- Trạng thái chưa có booking -->
          <div v-else class="luxury-history-empty">
            <div class="empty-icon">
              <i class="im im-icon-Hotel"></i>
            </div>
            <h3>Chưa có lịch sử đặt phòng</h3>
            <p>
              Quý khách hiện chưa có đặt phòng nào tại khách sạn. Hãy khám phá các hạng phòng sang trọng và đặt kỳ nghỉ ngay hôm nay.
            </p>
            <router-link to="/rooms" class="luxury-book-now-btn">
              <span>Khám phá các hạng phòng</span>
              <i class="im im-icon-Right-2"></i>
            </router-link>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useStore } from "vuex";
import { useRoute, useRouter } from "vue-router";
import { updateUserAPI } from "../api/auth";

export default {
  name: "UserProfile",
  setup() {
    const route = useRoute();
    const router = useRouter();
    const store = useStore();

    const getLoginUserId = (login = {}) => {
      const user =
        login.user && typeof login.user === "object" ? login.user : {};
      const id = user.id ?? user._id ?? login.id ?? login._id;
      return id === undefined || id === null || String(id).trim() === ""
        ? null
        : String(id).trim();
    };

    let storedUserLogin = {};
    const storedLogin = localStorage.getItem("userLogin");
    if (storedLogin) {
      try {
        const parsedLogin = JSON.parse(storedLogin);
        if (parsedLogin && typeof parsedLogin === "object") {
          storedUserLogin = parsedLogin;
        }
      } catch {
        localStorage.removeItem("userLogin");
      }
    }

    if (
      !getLoginUserId(store.state.auth.userLogin) &&
      getLoginUserId(storedUserLogin)
    ) {
      store.commit("auth/setUserLoginFromLocalStorage", storedUserLogin);
    }

    const userLogin = computed(() => store.state.auth.userLogin || {});
    const currentUserId = computed(() => getLoginUserId(userLogin.value));
    const roomsByUser = computed(() => store.state.ticket.roomsByUser || []);
    const isProfileAuthorized = ref(false);
    const isLoadingBookings = ref(false);
    const bookingLoadError = ref("");
    let bookingRequestId = 0;

    const loadBookingHistory = async (loggedInUserId) => {
      const requestId = ++bookingRequestId;
      isLoadingBookings.value = true;
      bookingLoadError.value = "";
      store.commit("ticket/setTicketListByUserMutation", []);

      try {
        const tickets = await store.dispatch(
          "ticket/getTicketListByUserAction",
          loggedInUserId
        );
        if (requestId !== bookingRequestId) return;
        store.commit("ticket/setTicketListByUserMutation", tickets);
      } catch (error) {
        if (requestId !== bookingRequestId) return;
        bookingLoadError.value =
          error instanceof TypeError
            ? "Dữ liệu lịch sử đặt phòng từ máy chủ không đúng định dạng."
            : "Không thể kết nối để tải lịch sử đặt phòng. Vui lòng thử lại.";
      } finally {
        if (requestId === bookingRequestId) {
          isLoadingBookings.value = false;
        }
      }
    };

    const currentCustomer = computed(() => {
      const user = userLogin.value.user;
      return user && typeof user === "object" ? user : userLogin.value;
    });

    let lastLoadedUserId = null;

    const syncAndLoadProfile = (routeUserId, loggedInUserId) => {
      // Nếu đã chuyển hẳn sang route khác (không còn là UserProfile), không can thiệp
      if (route.name && route.name !== "UserProfile") {
        return;
      }

      // Chưa đăng nhập -> chuyển sang trang SignIn
      if (!loggedInUserId) {
        lastLoadedUserId = null;
        isProfileAuthorized.value = false;
        store.commit("ticket/setTicketListByUserMutation", []);
        router.replace({ name: "SignIn" });
        return;
      }

      // Nếu URL có ID và ID này khác với tài khoản đang đăng nhập -> đồng bộ URL
      if (routeUserId && String(routeUserId) !== String(loggedInUserId)) {
        router.replace({
          name: "UserProfile",
          params: { userId: loggedInUserId },
        });
        return;
      }

      // Xác thực hợp lệ
      isProfileAuthorized.value = true;

      // Chỉ gọi API tải lịch sử nếu chưa tải hoặc đổi tài khoản (chống trùng lặp)
      if (lastLoadedUserId !== loggedInUserId) {
        lastLoadedUserId = loggedInUserId;
        loadBookingHistory(loggedInUserId);
      }
    };

    onMounted(() => {
      syncAndLoadProfile(route.params.userId, currentUserId.value);
    });

    watch(
      () => [route.name, route.params.userId, currentUserId.value],
      ([routeName, routeUserId, loggedInUserId]) => {
        // Nếu đã rời khỏi UserProfile, bỏ qua
        if (routeName && routeName !== "UserProfile") {
          return;
        }
        syncAndLoadProfile(routeUserId, loggedInUserId);
      }
    );

    const formatPrice = (val) => {
      if (!val && val !== 0) return "Liên hệ";
      return Number(val).toLocaleString("vi-VN");
    };

    const formatBirthday = (val) => {
      if (!val) return "Chưa cập nhật";
      return val;
    };

    const formatDateTime = (dateStr) => {
      if (!dateStr) return "Chưa xác định";
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    // State phục vụ cập nhật thông tin cá nhân
    const isEditing = ref(false);
    const isSubmittingUpdate = ref(false);
    const updateSuccessMsg = ref("");
    const updateErrorMsg = ref("");

    const editForm = reactive({
      name: "",
      phone: "",
      birthday: "",
      gender: true,
      address: "",
    });

    const initEditForm = () => {
      const cust = currentCustomer.value || {};
      editForm.name = cust.name || "";
      editForm.phone = cust.phone || "";
      editForm.birthday = cust.birthday || "";
      editForm.gender = cust.gender !== undefined ? Boolean(cust.gender) : true;
      editForm.address = cust.address || "";
    };

    const toggleEditMode = () => {
      isEditing.value = !isEditing.value;
      updateSuccessMsg.value = "";
      updateErrorMsg.value = "";
      if (isEditing.value) {
        initEditForm();
      }
    };

    const handleUpdateProfile = async () => {
      if (!currentUserId.value) {
        updateErrorMsg.value = "Không xác định được ID người dùng.";
        return;
      }

      updateSuccessMsg.value = "";
      updateErrorMsg.value = "";
      isSubmittingUpdate.value = true;

      try {
        const payload = {
          name: editForm.name ? editForm.name.trim() : "",
          phone: editForm.phone ? editForm.phone.trim() : "",
          birthday: editForm.birthday || "",
          gender: Boolean(editForm.gender),
          address: editForm.address ? editForm.address.trim() : "",
        };

        const response = await updateUserAPI(Number(currentUserId.value), payload);
        
        // Backend có thể trả về user đã cập nhật trực tiếp hoặc trong response.data
        const updatedUser = (response && response.data) || response || payload;

        // Đồng bộ Vuex và localStorage
        store.commit("auth/updateUserProfileMutation", {
          ...payload,
          ...(typeof updatedUser === "object" ? updatedUser : {}),
        });

        updateSuccessMsg.value = "Cập nhật thông tin cá nhân thành công!";
        setTimeout(() => {
          isEditing.value = false;
        }, 1200);
      } catch (error) {
        console.error("Lỗi cập nhật thông tin cá nhân:", error);
        updateErrorMsg.value =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          "Không thể cập nhật thông tin lúc này. Vui lòng thử lại sau.";
      } finally {
        isSubmittingUpdate.value = false;
      }
    };

    return {
      currentCustomer,
      isProfileAuthorized,
      roomsByUser,
      isLoadingBookings,
      bookingLoadError,
      currentUserId,
      loadBookingHistory,
      formatPrice,
      formatBirthday,
      formatDateTime,
      isEditing,
      isSubmittingUpdate,
      updateSuccessMsg,
      updateErrorMsg,
      editForm,
      toggleEditMode,
      handleUpdateProfile,
    };
  },
};
</script>

<style src="@/assets/css/user-profile-luxury.css"></style>

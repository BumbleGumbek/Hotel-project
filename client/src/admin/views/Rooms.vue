<template>
  <section class="rooms-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">QUẢN LÝ LƯU TRÚ</p>
        <h1>Quản lý phòng</h1>
        <p class="page-description">
          Theo dõi và cập nhật thông tin các phòng khách sạn.
        </p>
      </div>
      <button
        class="button button-primary"
        type="button"
        @click="openCreateForm"
      >
        <span aria-hidden="true">＋</span>
        Thêm phòng
      </button>
    </header>

    <div
      v-if="notice.message"
      class="notice"
      :class="`notice-${notice.type}`"
      :role="notice.type === 'error' ? 'alert' : 'status'"
      :aria-live="notice.type === 'error' ? 'assertive' : 'polite'"
    >
      <span>{{ notice.message }}</span>
      <button
        class="notice-close"
        type="button"
        aria-label="Đóng thông báo"
        @click="clearNotice"
      >
        ×
      </button>
    </div>

    <div class="rooms-toolbar">
      <label class="search-field" for="room-search">
        <span class="visually-hidden">Tìm kiếm phòng theo tên</span>
        <input
          id="room-search"
          v-model="searchQuery"
          type="search"
          placeholder="Tìm kiếm theo tên phòng..."
        />
      </label>
      <p class="result-count">
        {{ filteredRooms.length }} / {{ rooms.length }} phòng
      </p>
    </div>

    <div v-if="isLoadingRooms" class="empty-state" role="status">
      <h2>Đang tải danh sách phòng...</h2>
    </div>

    <div v-else-if="roomsLoadError" class="empty-state" role="alert">
      <h2>Không thể tải danh sách phòng</h2>
      <p>{{ roomsLoadError }}</p>
      <button class="button button-secondary" type="button" @click="loadRooms">
        Thử tải lại
      </button>
    </div>

    <div v-else-if="filteredRooms.length" class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Tên phòng</th>
              <th scope="col">Hình ảnh</th>
              <th scope="col">Giá tiền</th>
              <th scope="col">Khách tối đa</th>
              <th scope="col">Địa điểm</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="room in filteredRooms" :key="room.id">
              <td class="room-id">#{{ room.id }}</td>
              <td class="room-name">{{ room.name }}</td>
              <td>
                <img
                  v-if="room.image && !hasRoomImageError(room.id)"
                  class="room-image"
                  :src="room.image"
                  :alt="`Ảnh của ${room.name}`"
                  @error="handleRoomImageError(room.id)"
                />
                <span
                  v-else
                  class="room-image room-image-fallback"
                  role="img"
                  :aria-label="`Ảnh của ${room.name} không khả dụng`"
                >
                  Ảnh không khả dụng
                </span>
              </td>
              <td class="room-price">{{ formatPrice(room.price) }}</td>
              <td>{{ formatGuests(room.guests) }}</td>
              <td>{{ getLocationName(room.locationId) }}</td>
              <td>
                <div class="row-actions">
                  <button
                    class="button button-secondary"
                    type="button"
                    :aria-label="`Chỉnh sửa phòng ${room.name}`"
                    @click="openEditForm(room)"
                  >
                    Sửa
                  </button>
                  <button
                    class="button button-danger"
                    type="button"
                    :aria-label="`Xóa phòng ${room.name}`"
                    @click="requestDelete(room)"
                  >
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-state-icon" aria-hidden="true">⌂</div>
      <h2>
        {{ searchQuery.trim() ? "Không tìm thấy phòng" : "Chưa có phòng" }}
      </h2>
      <p>
        {{
          searchQuery.trim()
            ? "Không có phòng nào khớp với nội dung tìm kiếm."
            : "Thêm phòng đầu tiên để bắt đầu quản lý danh sách."
        }}
      </p>
      <button
        v-if="!searchQuery.trim()"
        class="button button-primary"
        type="button"
        @click="openCreateForm"
      >
        Thêm phòng
      </button>
    </div>

    <div
      v-if="isFormOpen"
      class="modal-backdrop"
      @click.self="!isSaving && closeForm()"
      @keydown.esc="!isSaving && closeForm()"
    >
      <section
        class="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="room-form-title"
      >
        <header class="modal-header">
          <div>
            <p class="eyebrow">THÔNG TIN PHÒNG</p>
            <h2 id="room-form-title">
              {{
                editingRoomId === null ? "Thêm phòng mới" : "Chỉnh sửa phòng"
              }}
            </h2>
          </div>
          <button
            class="modal-close"
            type="button"
            aria-label="Đóng biểu mẫu"
            :disabled="isSaving"
            @click="closeForm"
          >
            ×
          </button>
        </header>

        <form
          v-if="!isDetailLoading"
          class="room-form"
          novalidate
          @submit.prevent="saveRoom"
        >
          <div class="form-field">
            <label for="room-name">Tên phòng <span>*</span></label>
            <input
              id="room-name"
              v-model="roomForm.name"
              type="text"
              maxlength="120"
              placeholder="Ví dụ: Phòng nghỉ hướng biển"
              required
            />
          </div>

          <div class="form-row">
            <div class="form-field">
              <label for="room-price">Giá tiền (VND) <span>*</span></label>
              <input
                id="room-price"
                v-model.number="roomForm.price"
                type="number"
                min="1"
                step="1"
                placeholder="Ví dụ: 1200000"
                required
              />
            </div>
            <div class="form-field">
              <label for="room-guests">Số khách tối đa <span>*</span></label>
              <input
                id="room-guests"
                v-model.number="roomForm.guests"
                type="number"
                min="1"
                step="1"
                placeholder="Ví dụ: 2"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-field">
              <label for="room-bedrooms">Số phòng ngủ</label>
              <input
                id="room-bedrooms"
                v-model.number="roomForm.bedRoom"
                type="number"
                step="1"
              />
            </div>
            <div class="form-field">
              <label for="room-bath">Số phòng tắm</label>
              <input
                id="room-bath"
                v-model.number="roomForm.bath"
                type="number"
                step="1"
              />
            </div>
          </div>

          <div class="form-field">
            <label for="room-location">Địa điểm <span>*</span></label>
            <select
              id="room-location"
              v-model="roomForm.locationId"
              :disabled="isLoadingLocations || Boolean(locationsLoadError)"
              required
            >
              <option disabled value="">
                {{
                  isLoadingLocations
                    ? "Đang tải địa điểm..."
                    : locationsLoadError
                    ? "Không thể tải địa điểm"
                    : "Chọn địa điểm"
                }}
              </option>
              <option
                v-for="location in locations"
                :key="location.id"
                :value="location.id"
              >
                {{ location.name }}
              </option>
            </select>
            <p v-if="locationsLoadError" class="field-help" role="alert">
              {{ locationsLoadError }}
              <button type="button" @click="loadLocations">Tải lại</button>
            </p>
          </div>

          <div class="form-field">
            <label for="room-description">Mô tả</label>
            <textarea
              id="room-description"
              v-model="roomForm.description"
              rows="3"
              maxlength="500"
              placeholder="Mô tả ngắn về phòng..."
            ></textarea>
          </div>

          <div class="form-field">
            <label for="room-image">
              Hình ảnh
              <span v-if="editingRoomId === null">*</span>
            </label>
            <input
              id="room-image"
              type="file"
              accept="image/*"
              :required="editingRoomId === null"
              @change="handleImageChange"
            />
            <img
              v-if="roomForm.imagePreviewUrl && !isPreviewImageError"
              class="room-form-image"
              :src="roomForm.imagePreviewUrl"
              alt="Ảnh phòng mới đã chọn"
              @error="isPreviewImageError = true"
            />
            <p
              v-else-if="roomForm.imagePreviewUrl"
              class="field-help"
              role="status"
            >
              Không thể xem trước ảnh đã chọn.
            </p>
            <img
              v-else-if="roomForm.currentImage && !isCurrentImageError"
              class="room-form-image"
              :src="roomForm.currentImage"
              alt="Ảnh phòng hiện tại"
              @error="isCurrentImageError = true"
            />
            <p
              v-else-if="roomForm.currentImage"
              class="field-help"
              role="status"
            >
              Ảnh hiện tại không tải được.
            </p>
            <p class="field-help">
              {{
                editingRoomId === null
                  ? "Chọn tệp ảnh phòng để tải lên."
                  : "Chọn tệp mới nếu muốn thay ảnh; để trống để giữ ảnh hiện tại."
              }}
            </p>
          </div>

          <footer class="form-actions">
            <button
              class="button button-secondary"
              type="button"
              :disabled="isSaving"
              @click="closeForm"
            >
              Hủy
            </button>
            <button
              class="button button-primary"
              type="submit"
              :disabled="isSaving"
            >
              {{
                isSaving
                  ? "Đang lưu..."
                  : editingRoomId === null
                  ? "Lưu phòng"
                  : "Lưu thay đổi"
              }}
            </button>
          </footer>
        </form>
        <p v-else class="field-help" role="status">
          Đang tải thông tin phòng...
        </p>
      </section>
    </div>

    <div
      v-if="isDeleteConfirmOpen"
      class="modal-backdrop"
      @click.self="cancelDelete"
      @keydown.esc="cancelDelete"
    >
      <section
        class="modal-panel confirm-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
      >
        <header class="modal-header">
          <div>
            <p class="eyebrow">XÁC NHẬN THAO TÁC</p>
            <h2 id="delete-title">Xóa phòng</h2>
          </div>
          <button
            class="modal-close"
            type="button"
            aria-label="Đóng hộp thoại"
            :disabled="isDeleting"
            @click="cancelDelete"
          >
            ×
          </button>
        </header>
        <p class="confirm-message">
          Bạn có chắc muốn xóa phòng
          <strong>{{ roomToDelete && roomToDelete.name }}</strong
          >? Thao tác này không thể hoàn tác.
        </p>
        <footer class="form-actions">
          <button
            class="button button-secondary"
            type="button"
            :disabled="isDeleting"
            @click="cancelDelete"
          >
            Hủy
          </button>
          <button
            class="button button-danger"
            type="button"
            :disabled="isDeleting"
            @click="confirmDelete"
          >
            {{ isDeleting ? "Đang xóa..." : "Xóa phòng" }}
          </button>
        </footer>
      </section>
    </div>
  </section>
</template>

<script>
import {
  createRoomAPI,
  deleteRoomAPI,
  getAdminRoomListAPI,
  getRoomDetailAPI,
  updateRoomAPI,
} from "../../api/rooms";
import { getAdminLocationListAPI } from "../../api/location";

export default {
  name: "Rooms",
  data() {
    return {
      rooms: [],
      locations: [],
      isLoadingRooms: true,
      isLoadingLocations: true,
      roomsLoadError: "",
      locationsLoadError: "",
      failedRoomImageIds: [],
      isPreviewImageError: false,
      isCurrentImageError: false,
      searchQuery: "",
      isFormOpen: false,
      editingRoomId: null,
      isDetailLoading: false,
      isSaving: false,
      roomForm: {
        name: "",
        image: null,
        currentImage: "",
        imagePreviewUrl: "",
        price: "",
        guests: "",
        bedRoom: "",
        bath: "",
        locationId: "",
        description: "",
      },
      isDeleteConfirmOpen: false,
      roomToDelete: null,
      isDeleting: false,
      notice: {
        message: "",
        type: "success",
      },
    };
  },
  computed: {
    filteredRooms() {
      const query = this.normalizeSearchText(this.searchQuery.trim());
      if (!query) return this.rooms;

      return this.rooms.filter((room) =>
        this.normalizeSearchText(room.name).includes(query)
      );
    },
  },
  mounted() {
    this.loadRooms();
    this.loadLocations();
  },
  beforeUnmount() {
    this.revokeImagePreview();
  },
  methods: {
    normalizeSearchText(value) {
      return String(value || "")
        .toLocaleLowerCase("vi")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
    },
    formatPrice(price) {
      if (price === null || price === undefined || price === "") return "—";
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
      }).format(price);
    },
    formatGuests(guests) {
      return guests === null || guests === undefined || guests === ""
        ? "—"
        : `${guests} khách`;
    },
    hasRoomImageError(roomId) {
      return this.failedRoomImageIds.includes(String(roomId));
    },
    handleRoomImageError(roomId) {
      const id = String(roomId);
      if (!this.failedRoomImageIds.includes(id)) {
        this.failedRoomImageIds = [...this.failedRoomImageIds, id];
      }
    },
    revokeImagePreview() {
      if (this.roomForm.imagePreviewUrl) {
        URL.revokeObjectURL(this.roomForm.imagePreviewUrl);
      }
    },
    getLocationName(locationId) {
      if (
        locationId === undefined ||
        locationId === null ||
        locationId === ""
      ) {
        return "Chưa gán địa điểm";
      }
      const location = this.locations.find(
        (item) => String(item.id) === String(locationId)
      );
      return location ? location.name : `Mã địa điểm ${locationId}`;
    },
    getApiErrorMessage(error, fallback) {
      const backendMessage =
        error &&
        error.response &&
        error.response.data &&
        error.response.data.message;
      if (backendMessage) return backendMessage;
      if (error && error.message) return `${fallback} ${error.message}`;
      return fallback;
    },
    async loadRooms() {
      this.isLoadingRooms = true;
      this.roomsLoadError = "";
      try {
        const response = await getAdminRoomListAPI();
        const pagination = response && response.pagination;
        if (
          !response ||
          !Array.isArray(response.data) ||
          !pagination ||
          !Number.isInteger(Number(pagination.currentPage)) ||
          !Number.isInteger(Number(pagination.totalPages)) ||
          !Number.isInteger(Number(pagination.limit)) ||
          Number(pagination.currentPage) < 1 ||
          Number(pagination.totalPages) < 0 ||
          Number(pagination.limit) < 1
        ) {
          throw new TypeError("API phòng không trả về danh sách hợp lệ.");
        }
        const rooms = response.data.slice();
        const currentPage = Number(pagination.currentPage);
        const totalPages = Number(pagination.totalPages);
        const limit = Number(pagination.limit);
        for (let page = currentPage + 1; page <= totalPages; page += 1) {
          const pageResponse = await getAdminRoomListAPI({ page, limit });
          if (
            !pageResponse ||
            !Array.isArray(pageResponse.data) ||
            !pageResponse.pagination ||
            Number(pageResponse.pagination.currentPage) !== page
          ) {
            throw new TypeError("API phòng không trả về trang dữ liệu hợp lệ.");
          }
          rooms.push(...pageResponse.data);
        }
        this.rooms = rooms;
        this.failedRoomImageIds = [];
        return true;
      } catch (error) {
        this.roomsLoadError = this.getApiErrorMessage(
          error,
          "Không thể tải danh sách phòng."
        );
        return false;
      } finally {
        this.isLoadingRooms = false;
      }
    },
    async loadLocations() {
      const previousError = this.locationsLoadError;
      this.isLoadingLocations = true;
      this.locationsLoadError = "";
      try {
        const locations = await getAdminLocationListAPI();
        if (!Array.isArray(locations)) {
          throw new TypeError("API địa điểm không trả về danh sách hợp lệ.");
        }
        this.locations = locations;
        if (previousError && this.notice.message === previousError) {
          this.clearNotice();
        }
        return true;
      } catch (error) {
        this.locationsLoadError = this.getApiErrorMessage(
          error,
          "Không thể tải danh sách địa điểm."
        );
        this.showNotice(this.locationsLoadError, "error");
        return false;
      } finally {
        this.isLoadingLocations = false;
      }
    },
    createEmptyRoom() {
      return {
        name: "",
        image: null,
        currentImage: "",
        imagePreviewUrl: "",
        price: "",
        guests: "",
        bedRoom: "",
        bath: "",
        locationId: "",
        description: "",
      };
    },
    openCreateForm() {
      this.clearNotice();
      this.revokeImagePreview();
      this.editingRoomId = null;
      this.isDetailLoading = false;
      this.isPreviewImageError = false;
      this.isCurrentImageError = false;
      this.roomForm = this.createEmptyRoom();
      this.isFormOpen = true;
    },
    async openEditForm(room) {
      if (this.isDetailLoading) return;
      this.clearNotice();
      this.revokeImagePreview();
      this.editingRoomId = room.id;
      this.isPreviewImageError = false;
      this.isCurrentImageError = false;
      this.roomForm = this.createEmptyRoom();
      this.isFormOpen = true;
      this.isDetailLoading = true;
      try {
        const detail = await getRoomDetailAPI(room.id);
        if (
          !detail ||
          typeof detail !== "object" ||
          Array.isArray(detail) ||
          detail.id === undefined ||
          detail.id === null
        ) {
          throw new TypeError("API không trả về thông tin phòng hợp lệ.");
        }
        if (String(this.editingRoomId) !== String(room.id)) return;
        this.roomForm = {
          name: detail.name || "",
          image: null,
          currentImage: detail.image || "",
          imagePreviewUrl: "",
          price: detail.price ?? "",
          guests: detail.guests ?? "",
          bedRoom: detail.bedRoom ?? "",
          bath: detail.bath ?? "",
          locationId: detail.locationId ?? "",
          description: detail.description || "",
        };
      } catch (error) {
        if (String(this.editingRoomId) === String(room.id)) {
          this.closeForm();
          this.showNotice(
            this.getApiErrorMessage(error, "Không thể tải thông tin phòng."),
            "error"
          );
        }
      } finally {
        this.isDetailLoading = false;
      }
    },
    closeForm() {
      this.revokeImagePreview();
      this.isFormOpen = false;
      this.editingRoomId = null;
      this.isDetailLoading = false;
      this.isPreviewImageError = false;
      this.isCurrentImageError = false;
      this.roomForm = this.createEmptyRoom();
    },
    handleImageChange(event) {
      const files = event.target.files;
      this.revokeImagePreview();
      this.roomForm.image = files && files.length ? files[0] : null;
      this.roomForm.imagePreviewUrl = "";
      this.isPreviewImageError = false;
      if (this.roomForm.image) {
        try {
          this.roomForm.imagePreviewUrl = URL.createObjectURL(
            this.roomForm.image
          );
        } catch (error) {
          this.isPreviewImageError = true;
          this.showNotice("Không thể tạo bản xem trước ảnh đã chọn.", "error");
        }
      }
    },
    validateRoomForm() {
      if (!this.roomForm.name || !this.roomForm.name.trim()) {
        return "Vui lòng nhập tên phòng.";
      }

      const price = Number(this.roomForm.price);
      if (!Number.isInteger(price) || price <= 0) {
        return "Giá tiền phải là số nguyên lớn hơn 0.";
      }

      const hasGuests =
        this.roomForm.guests !== "" &&
        this.roomForm.guests !== null &&
        this.roomForm.guests !== undefined;
      const guests = Number(this.roomForm.guests);
      if (
        (this.editingRoomId === null && !hasGuests) ||
        (hasGuests && (!Number.isInteger(guests) || guests < 1))
      ) {
        return "Số khách tối đa phải là số nguyên lớn hơn 0.";
      }

      for (const field of ["bedRoom", "bath"]) {
        const value = this.roomForm[field];
        if (
          value !== "" &&
          value !== null &&
          value !== undefined &&
          (!Number.isInteger(Number(value)) || Number(value) < 0)
        ) {
          return "Số phòng ngủ và phòng tắm phải là số nguyên không âm.";
        }
      }

      const hasLocation = this.locations.some(
        (location) => String(location.id) === String(this.roomForm.locationId)
      );
      if (!hasLocation) {
        return "Vui lòng chọn địa điểm hợp lệ.";
      }

      if (
        this.editingRoomId === null &&
        (!this.roomForm.image || !this.roomForm.image.name)
      ) {
        return "Vui lòng chọn tệp ảnh phòng.";
      }

      return "";
    },
    async saveRoom() {
      if (this.isSaving) return;
      const validationMessage = this.validateRoomForm();
      if (validationMessage) {
        this.showNotice(validationMessage, "error");
        return;
      }

      const roomData = {
        name: this.roomForm.name.trim(),
        price: Number(this.roomForm.price),
        locationId: Number(this.roomForm.locationId),
        description: this.roomForm.description.trim(),
      };
      if (
        this.roomForm.guests !== "" &&
        this.roomForm.guests !== null &&
        this.roomForm.guests !== undefined
      ) {
        roomData.guests = Number(this.roomForm.guests);
      }
      for (const field of ["bedRoom", "bath"]) {
        const value = this.roomForm[field];
        if (value !== "" && value !== null && value !== undefined) {
          roomData[field] = Number(value);
        }
      }

      this.isSaving = true;
      try {
        const formData = new FormData();
        formData.append("name", roomData.name);
        if (roomData.guests !== undefined) {
          formData.append("guests", String(roomData.guests));
        }
        if (roomData.bedRoom !== undefined) {
          formData.append("bedRoom", String(roomData.bedRoom));
        }
        if (roomData.bath !== undefined) {
          formData.append("bath", String(roomData.bath));
        }
        formData.append("description", roomData.description);
        formData.append("price", String(roomData.price));
        formData.append("locationId", String(roomData.locationId));
        if (this.roomForm.image) {
          formData.append("image", this.roomForm.image);
        }

        const isEditing = this.editingRoomId !== null;
        if (isEditing) {
          await updateRoomAPI(this.editingRoomId, formData);
        } else {
          await createRoomAPI(formData);
        }

        this.closeForm();
        this.showNotice(
          isEditing ? "Đã cập nhật thông tin phòng." : "Đã thêm phòng mới.",
          "success"
        );

        const refreshed = await this.loadRooms();
        if (!refreshed) {
          this.showNotice(
            `Thao tác đã thành công nhưng không thể tải lại danh sách. ${this.roomsLoadError}`,
            "error"
          );
        }
      } catch (error) {
        this.showNotice(
          this.getApiErrorMessage(error, "Không thể lưu phòng."),
          "error"
        );
      } finally {
        this.isSaving = false;
      }
    },
    requestDelete(room) {
      this.clearNotice();
      this.roomToDelete = room;
      this.isDeleteConfirmOpen = true;
    },
    cancelDelete() {
      if (this.isDeleting) return;
      this.isDeleteConfirmOpen = false;
      this.roomToDelete = null;
    },
    async confirmDelete() {
      if (!this.roomToDelete || this.isDeleting) return;
      const deletedRoomName = this.roomToDelete.name;
      const roomId = this.roomToDelete.id;
      this.isDeleting = true;
      try {
        await deleteRoomAPI(roomId);
        this.rooms = this.rooms.filter(
          (room) => String(room.id) !== String(roomId)
        );
        this.isDeleteConfirmOpen = false;
        this.roomToDelete = null;
        this.showNotice(`Đã xóa phòng "${deletedRoomName}".`, "success");

        const refreshed = await this.loadRooms();
        if (!refreshed) {
          this.showNotice(
            `Đã xóa phòng nhưng không thể tải lại danh sách. ${this.roomsLoadError}`,
            "error"
          );
        }
      } catch (error) {
        this.showNotice(
          this.getApiErrorMessage(error, "Không thể xóa phòng."),
          "error"
        );
      } finally {
        this.isDeleting = false;
      }
    },
    showNotice(message, type) {
      this.notice = { message, type };
    },
    clearNotice() {
      this.notice = { message: "", type: "success" };
    },
  },
};
</script>

<style scoped src="../styles/rooms.css"></style>
<style scoped src="../styles/admin-crud.css"></style>

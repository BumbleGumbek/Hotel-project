<template>
  <section class="locations-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">DANH SÁCH ĐỊA ĐIỂM</p>
        <h1>Quản lý địa điểm</h1>
        <p class="page-description">
          Theo dõi và cập nhật thông tin các điểm đến tại Việt Nam.
        </p>
      </div>
      <button
        class="button button-primary"
        type="button"
        @click="openCreateForm"
      >
        <span aria-hidden="true">＋</span>
        Thêm địa điểm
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
        v-if="loadError && locations.length > 0"
        class="notice-retry"
        type="button"
        :disabled="isLoading"
        @click="loadLocations"
      >
        {{ isLoading ? "Đang tải..." : "Thử tải lại" }}
      </button>
      <button
        class="notice-close"
        type="button"
        aria-label="Đóng thông báo"
        @click="clearNotice"
      >
        ×
      </button>
    </div>

    <div class="locations-toolbar">
      <label class="search-field" for="location-search">
        <span class="visually-hidden">Tìm kiếm theo tên địa điểm</span>
        <input
          id="location-search"
          v-model="searchQuery"
          type="search"
          placeholder="Tìm kiếm theo tên địa điểm..."
        />
      </label>
      <p class="result-count">
        {{ filteredLocations.length }} / {{ locations.length }} địa điểm
      </p>
    </div>

    <div v-if="isLoading" class="empty-state" role="status">
      <h2>Đang tải danh sách địa điểm...</h2>
    </div>

    <div v-else-if="filteredLocations.length" class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Tên địa điểm</th>
              <th scope="col">Hình ảnh</th>
              <th scope="col">Tỉnh / thành phố, quốc gia</th>
              <th scope="col">Đánh giá</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="location in filteredLocations" :key="location.id">
              <td class="location-id">#{{ location.id }}</td>
              <td class="location-name">{{ location.name }}</td>
              <td>
                <img
                  class="location-image"
                  :src="location.image || getFallbackImage()"
                  :alt="`Ảnh địa điểm ${location.name}`"
                  loading="lazy"
                  @error="handleImageError"
                />
              </td>
              <td>
                {{ location.province
                }}<span v-if="location.country">, {{ location.country }}</span>
              </td>
              <td class="location-rating">{{ location.valueate }}</td>
              <td>
                <div class="row-actions">
                  <button
                    class="button button-secondary"
                    type="button"
                    :aria-label="`Chỉnh sửa địa điểm ${location.name}`"
                    @click="openEditForm(location)"
                  >
                    Sửa
                  </button>
                  <button
                    class="button button-danger"
                    type="button"
                    :aria-label="`Xóa địa điểm ${location.name}`"
                    @click="requestDelete(location)"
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

    <div
      v-else-if="loadError && locations.length === 0"
      class="empty-state"
      role="alert"
    >
      <h2>Không thể tải danh sách địa điểm</h2>
      <p>{{ loadError }}</p>
      <button
        class="button button-secondary"
        type="button"
        @click="loadLocations"
      >
        Thử tải lại
      </button>
    </div>

    <div v-else class="empty-state">
      <div class="empty-state-icon" aria-hidden="true">⌖</div>
      <h2>
        {{
          searchQuery.trim() ? "Không tìm thấy địa điểm" : "Chưa có địa điểm"
        }}
      </h2>
      <p>
        {{
          searchQuery.trim()
            ? "Không có địa điểm nào khớp với nội dung tìm kiếm."
            : "Thêm địa điểm đầu tiên để bắt đầu quản lý danh sách."
        }}
      </p>
      <button
        v-if="!searchQuery.trim()"
        class="button button-primary"
        type="button"
        @click="openCreateForm"
      >
        Thêm địa điểm
      </button>
    </div>

    <div
      v-if="isFormOpen"
      class="modal-backdrop"
      @click.self="closeForm"
      @keydown.esc="closeForm"
    >
      <section
        class="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-form-title"
      >
        <header class="modal-header">
          <div>
            <p class="eyebrow">THÔNG TIN ĐỊA ĐIỂM</p>
            <h2 id="location-form-title">
              {{
                editingLocationId === null
                  ? "Thêm địa điểm mới"
                  : "Chỉnh sửa địa điểm"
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
          class="location-form"
          novalidate
          @submit.prevent="saveLocation"
        >
          <div class="form-field">
            <label for="location-name">Tên địa điểm <span>*</span></label>
            <input
              id="location-name"
              v-model="locationForm.name"
              type="text"
              maxlength="120"
              placeholder="Ví dụ: Bãi biển Mỹ Khê"
              required
            />
          </div>

          <div class="form-field">
            <label for="location-province">
              Tỉnh / thành phố <span>*</span>
            </label>
            <input
              id="location-province"
              v-model="locationForm.province"
              type="text"
              maxlength="100"
              placeholder="Ví dụ: Đà Nẵng"
              required
            />
          </div>

          <div class="form-field">
            <label for="location-country">Quốc gia <span>*</span></label>
            <input
              id="location-country"
              v-model="locationForm.country"
              type="text"
              maxlength="100"
              placeholder="Ví dụ: Việt Nam"
              required
            />
          </div>

          <div class="form-field">
            <label for="location-valueate">Đánh giá <span>*</span></label>
            <input
              id="location-valueate"
              v-model.number="locationForm.valueate"
              type="number"
              step="1"
              required
            />
          </div>

          <div v-if="editingLocationId === null" class="form-field">
            <label for="location-image">Hình ảnh <span>*</span></label>
            <input
              id="location-image"
              type="file"
              accept="image/*"
              required
              @change="handleImageChange"
            />
            <p class="field-help">Chọn tệp ảnh để tải lên.</p>

            <img
              v-if="imagePreviewUrl"
              class="location-form-image"
              :src="imagePreviewUrl"
              alt="Ảnh xem trước địa điểm"
            />
          </div>
          <div v-else class="form-field">
            <label>Hình ảnh hiện tại</label>
            <img
              v-if="locationForm.currentImage"
              class="location-form-image"
              :src="locationForm.currentImage"
              alt="Ảnh địa điểm hiện tại"
              @error="handleImageError"
            />
            <p class="field-help">
              API cập nhật hiện không nhận ảnh; ảnh được giữ nguyên khi lưu.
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
                  : editingLocationId === null
                  ? "Lưu địa điểm"
                  : "Lưu thay đổi"
              }}
            </button>
          </footer>
        </form>
        <p v-else class="field-help" role="status">
          Đang tải thông tin địa điểm...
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
        aria-labelledby="delete-location-title"
      >
        <header class="modal-header">
          <div>
            <p class="eyebrow">XÁC NHẬN THAO TÁC</p>
            <h2 id="delete-location-title">Xóa địa điểm</h2>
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
          Bạn có chắc muốn xóa địa điểm
          <strong>{{ locationToDelete && locationToDelete.name }}</strong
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
            {{ isDeleting ? "Đang xóa..." : "Xóa địa điểm" }}
          </button>
        </footer>
      </section>
    </div>
  </section>
</template>

<script>
import {
  createLocationAPI,
  deleteLocationAPI,
  getAdminLocationListAPI,
  getLocationDetailAPI,
  updateLocationAPI,
} from "../../api/location";

export default {
  name: "Locations",
  data() {
    return {
      locations: [],
      isLoading: true,
      loadError: "",
      searchQuery: "",
      isFormOpen: false,
      editingLocationId: null,
      isDetailLoading: false,
      isSaving: false,
      imagePreviewUrl: "",
      locationForm: {
        name: "",
        province: "",
        country: "",
        valueate: "",
        image: null,
        currentImage: "",
      },
      isDeleteConfirmOpen: false,
      locationToDelete: null,
      isDeleting: false,
      notice: {
        message: "",
        type: "success",
      },
    };
  },
  computed: {
    filteredLocations() {
      const query = this.normalizeSearchText(this.searchQuery.trim());
      if (!query) return this.locations;

      return this.locations.filter((location) =>
        this.normalizeSearchText(location.name).includes(query)
      );
    },
  },
  mounted() {
    this.loadLocations();
  },
  methods: {
    normalizeSearchText(value) {
      return String(value || "")
        .toLocaleLowerCase("vi")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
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
    async loadLocations() {
      const hadLoadError = Boolean(this.loadError);
      this.isLoading = true;
      this.loadError = "";
      if (hadLoadError && this.notice.type === "error") this.clearNotice();
      try {
        const locations = await getAdminLocationListAPI();
        if (!Array.isArray(locations)) {
          throw new TypeError("API địa điểm không trả về danh sách hợp lệ.");
        }
        this.locations = locations;
        if (this.notice.type === "error") this.clearNotice();
        return true;
      } catch (error) {
        this.loadError = this.getApiErrorMessage(
          error,
          "Không thể tải danh sách địa điểm."
        );
        this.showNotice(this.loadError, "error");
        return false;
      } finally {
        this.isLoading = false;
      }
    },
    createEmptyLocation() {
      return {
        name: "",
        province: "",
        country: "",
        valueate: "",
        image: null,
        currentImage: "",
      };
    },
    
  getFallbackImage() {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200">
        <rect width="100%" height="100%" fill="#f4eee6"/>
        <text x="50%" y="50%" text-anchor="middle"
          dominant-baseline="middle" fill="#8c7e70"
          font-size="16" font-family="Arial">
          Không có hình ảnh
        </text>
      </svg>
    `;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  },

  handleImageError(event) {
    if (event.target.dataset.fallbackApplied) return;

    event.target.dataset.fallbackApplied = "true";
    event.target.src = this.getFallbackImage();
  },

  revokeImagePreview() {
    if (this.imagePreviewUrl) {
      URL.revokeObjectURL(this.imagePreviewUrl);
      this.imagePreviewUrl = "";
    }
  },

  openCreateForm() {
    if (this.isSaving) return;

    this.revokeImagePreview();
    this.clearNotice();
    this.editingLocationId = null;
    this.isDetailLoading = false;
    this.locationForm = this.createEmptyLocation();
    this.isFormOpen = true;
  },

  async openEditForm(location) {
    if (this.isDetailLoading || this.isSaving) return;

    this.revokeImagePreview();
    this.clearNotice();
    this.editingLocationId = location.id;
    this.locationForm = this.createEmptyLocation();
    this.isFormOpen = true;
    this.isDetailLoading = true;

    try {
      const detail = await getLocationDetailAPI(location.id);

      if (
        !detail ||
        typeof detail !== "object" ||
        Array.isArray(detail) ||
        detail.id === undefined ||
        detail.id === null
      ) {
        throw new TypeError("API không trả về thông tin địa điểm hợp lệ.");
      }

      if (String(this.editingLocationId) !== String(location.id)) return;

      this.locationForm = {
        name: detail.name || "",
        province: detail.province || "",
        country: detail.country || "",
        valueate: detail.valueate ?? "",
        image: null,
        currentImage: detail.image || "",
      };
    } catch (error) {
      if (String(this.editingLocationId) === String(location.id)) {
        this.closeForm();
        this.showNotice(
          this.getApiErrorMessage(error, "Không thể tải thông tin địa điểm."),
          "error"
        );
      }
    } finally {
      this.isDetailLoading = false;
    }
  },

  closeForm() {
    if (this.isSaving) return;

    this.revokeImagePreview();
    this.isFormOpen = false;
    this.editingLocationId = null;
    this.locationForm = this.createEmptyLocation();
  },

  handleImageChange(event) {
    this.revokeImagePreview();

    const files = event.target.files;
    const selectedFile = files && files.length ? files[0] : null;

    this.locationForm.image = selectedFile;

    if (selectedFile) {
      this.imagePreviewUrl = URL.createObjectURL(selectedFile);
    }
  },

    validateLocationForm() {
      if (!this.locationForm.name || !this.locationForm.name.trim()) {
        return "Vui lòng nhập tên địa điểm.";
      }

      if (!this.locationForm.province || !this.locationForm.province.trim()) {
        return "Vui lòng nhập tỉnh hoặc thành phố.";
      }

      if (!this.locationForm.country || !this.locationForm.country.trim()) {
        return "Vui lòng nhập quốc gia.";
      }

      if (
        this.locationForm.valueate === "" ||
        this.locationForm.valueate === null ||
        !Number.isInteger(Number(this.locationForm.valueate))
      ) {
        return "Đánh giá phải là số nguyên.";
      }

      if (
        this.editingLocationId === null &&
        (!this.locationForm.image || !this.locationForm.image.name)
      ) {
        return "Vui lòng chọn tệp ảnh.";
      }

      return "";
    },
    async saveLocation() {
      if (this.isSaving) return;
      const validationMessage = this.validateLocationForm();
      if (validationMessage) {
        this.showNotice(validationMessage, "error");
        return;
      }

      const locationData = {
        name: this.locationForm.name.trim(),
        province: this.locationForm.province.trim(),
        country: this.locationForm.country.trim(),
        valueate: Number(this.locationForm.valueate),
      };

      this.isSaving = true;
      try {
        if (this.editingLocationId !== null) {
          const locationId = this.editingLocationId;
          await updateLocationAPI(locationId, locationData);
          this.locations = this.locations.map((location) =>
            String(location.id) === String(locationId)
              ? { ...location, ...locationData }
              : location
          );
          this.closeForm();
          this.showNotice("Đã cập nhật thông tin địa điểm.", "success");
        } else {
          const formData = new FormData();
          formData.append("name", locationData.name);
          formData.append("province", locationData.province);
          formData.append("country", locationData.country);
          formData.append("valueate", String(locationData.valueate));
          formData.append("image", this.locationForm.image);
          await createLocationAPI(formData);
          this.closeForm();
          this.showNotice("Đã thêm địa điểm mới.", "success");
        }

        const refreshed = await this.loadLocations();
        if (!refreshed) {
          const refreshError = this.notice.message;
          this.showNotice(
            `Thao tác đã thành công nhưng không thể tải lại danh sách. ${refreshError}`,
            "error"
          );
        }
      } catch (error) {
        this.showNotice(
          this.getApiErrorMessage(error, "Không thể lưu địa điểm."),
          "error"
        );
      } finally {
        this.isSaving = false;
      }
    },
    requestDelete(location) {
      this.clearNotice();
      this.locationToDelete = location;
      this.isDeleteConfirmOpen = true;
    },
    cancelDelete() {
      if (this.isDeleting) return;
      this.isDeleteConfirmOpen = false;
      this.locationToDelete = null;
    },
    async confirmDelete() {
      if (!this.locationToDelete || this.isDeleting) return;

      const locationId = this.locationToDelete.id;
      const deletedLocationName = this.locationToDelete.name;
      this.isDeleting = true;
      try {
        await deleteLocationAPI(locationId);
        this.locations = this.locations.filter(
          (location) => String(location.id) !== String(locationId)
        );
        this.isDeleteConfirmOpen = false;
        this.locationToDelete = null;
        this.showNotice(`Đã xóa địa điểm "${deletedLocationName}".`, "success");

        const refreshed = await this.loadLocations();
        if (!refreshed) {
          const refreshError = this.notice.message;
          this.showNotice(
            `Đã xóa địa điểm nhưng không thể tải lại danh sách. ${refreshError}`,
            "error"
          );
        }
      } catch (error) {
        this.showNotice(
          this.getApiErrorMessage(error, "Không thể xóa địa điểm."),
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
    beforeUnmount() {
    this.revokeImagePreview();
  },
};
</script>

<style scoped src="../styles/locations.css"></style>
<style scoped src="../styles/admin-crud.css"></style>

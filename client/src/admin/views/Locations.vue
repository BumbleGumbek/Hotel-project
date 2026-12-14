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

    <div v-if="filteredLocations.length" class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Tên địa điểm</th>
              <th scope="col">Hình ảnh</th>
              <th scope="col">Tỉnh / thành phố</th>
              <th scope="col">Mô tả</th>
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
                  :src="location.image"
                  :alt="`Ảnh địa điểm ${location.name}`"
                  loading="lazy"
                />
              </td>
              <td>{{ location.city }}</td>
              <td class="location-description">{{ location.description }}</td>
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
            @click="closeForm"
          >
            ×
          </button>
        </header>

        <form class="location-form" novalidate @submit.prevent="saveLocation">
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
            <label for="location-city">Tỉnh / thành phố <span>*</span></label>
            <input
              id="location-city"
              v-model="locationForm.city"
              type="text"
              maxlength="100"
              placeholder="Ví dụ: Đà Nẵng"
              required
            />
          </div>

          <div class="form-field">
            <label for="location-description">Mô tả</label>
            <textarea
              id="location-description"
              v-model="locationForm.description"
              rows="3"
              maxlength="500"
              placeholder="Mô tả ngắn về địa điểm (không bắt buộc)..."
            ></textarea>
          </div>

          <div class="form-field">
            <label for="location-image"
              >Đường dẫn hình ảnh <span>*</span></label
            >
            <input
              id="location-image"
              v-model="locationForm.image"
              type="url"
              placeholder="https://example.com/hinh-anh.jpg"
              required
            />
            <p class="field-help">
              Nhập đường dẫn bắt đầu bằng http:// hoặc https://.
            </p>
          </div>

          <footer class="form-actions">
            <button
              class="button button-secondary"
              type="button"
              @click="closeForm"
            >
              Hủy
            </button>
            <button class="button button-primary" type="submit">
              {{ editingLocationId === null ? "Lưu địa điểm" : "Lưu thay đổi" }}
            </button>
          </footer>
        </form>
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
            @click="cancelDelete"
          >
            Hủy
          </button>
          <button
            class="button button-danger"
            type="button"
            @click="confirmDelete"
          >
            Xóa địa điểm
          </button>
        </footer>
      </section>
    </div>
  </section>
</template>

<script>
export default {
  name: "Locations",
  data() {
    return {
      locations: [
        {
          id: 1,
          name: "Bãi biển Mỹ Khê",
          image:
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=480",
          city: "Đà Nẵng",
          description:
            "Bãi biển nổi tiếng với bờ cát trắng và làn nước trong xanh.",
        },
        {
          id: 2,
          name: "Hồ Xuân Hương",
          image:
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=480",
          city: "Đà Lạt",
          description: "Hồ nước thơ mộng nằm giữa trung tâm thành phố Đà Lạt.",
        },
        {
          id: 3,
          name: "Phố cổ Hà Nội",
          image:
            "https://images.unsplash.com/photo-1509030450996-dd1a26dda07a?w=480",
          city: "Hà Nội",
          description:
            "Khu phố lưu giữ nét kiến trúc và văn hóa đặc trưng của thủ đô.",
        },
        {
          id: 4,
          name: "Bến Nhà Rồng",
          image:
            "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=480",
          city: "Thành phố Hồ Chí Minh",
          description:
            "Địa danh lịch sử bên sông Sài Gòn, gần trung tâm thành phố.",
        },
        {
          id: 5,
          name: "Vịnh Nha Trang",
          image:
            "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=480",
          city: "Khánh Hòa",
          description:
            "Vịnh biển với nhiều đảo đẹp và hoạt động nghỉ dưỡng hấp dẫn.",
        },
      ],
      searchQuery: "",
      isFormOpen: false,
      editingLocationId: null,
      locationForm: {
        name: "",
        city: "",
        description: "",
        image: "",
      },
      isDeleteConfirmOpen: false,
      locationToDelete: null,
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
  methods: {
    normalizeSearchText(value) {
      return String(value || "")
        .toLocaleLowerCase("vi")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
    },
    createEmptyLocation() {
      return {
        name: "",
        city: "",
        description: "",
        image: "",
      };
    },
    openCreateForm() {
      this.clearNotice();
      this.editingLocationId = null;
      this.locationForm = this.createEmptyLocation();
      this.isFormOpen = true;
    },
    openEditForm(location) {
      this.clearNotice();
      this.editingLocationId = location.id;
      this.locationForm = { ...location };
      this.isFormOpen = true;
    },
    closeForm() {
      this.isFormOpen = false;
      this.editingLocationId = null;
      this.locationForm = this.createEmptyLocation();
    },
    validateLocationForm() {
      if (!this.locationForm.name || !this.locationForm.name.trim()) {
        return "Vui lòng nhập tên địa điểm.";
      }

      if (!this.locationForm.city || !this.locationForm.city.trim()) {
        return "Vui lòng nhập tỉnh hoặc thành phố.";
      }

      const image = this.locationForm.image.trim();
      if (!image) {
        return "Vui lòng nhập đường dẫn hình ảnh.";
      }

      try {
        const imageUrl = new URL(image);
        if (imageUrl.protocol !== "http:" && imageUrl.protocol !== "https:") {
          return "Đường dẫn hình ảnh phải bắt đầu bằng http:// hoặc https://.";
        }
      } catch {
        return "Vui lòng nhập đường dẫn hình ảnh hợp lệ.";
      }

      return "";
    },
    saveLocation() {
      const validationMessage = this.validateLocationForm();
      if (validationMessage) {
        this.showNotice(validationMessage, "error");
        return;
      }

      const locationData = {
        name: this.locationForm.name.trim(),
        city: this.locationForm.city.trim(),
        description: this.locationForm.description.trim(),
        image: this.locationForm.image.trim(),
      };

      if (this.editingLocationId !== null) {
        this.locations = this.locations.map((location) =>
          location.id === this.editingLocationId
            ? { ...location, ...locationData }
            : location
        );
        this.closeForm();
        this.showNotice("Đã cập nhật thông tin địa điểm.", "success");
        return;
      }

      const nextId =
        this.locations.reduce(
          (highestId, location) => Math.max(highestId, location.id),
          0
        ) + 1;
      this.locations.unshift({ id: nextId, ...locationData });
      this.closeForm();
      this.showNotice("Đã thêm địa điểm mới.", "success");
    },
    requestDelete(location) {
      this.clearNotice();
      this.locationToDelete = location;
      this.isDeleteConfirmOpen = true;
    },
    cancelDelete() {
      this.isDeleteConfirmOpen = false;
      this.locationToDelete = null;
    },
    confirmDelete() {
      if (!this.locationToDelete) return;

      const deletedLocationName = this.locationToDelete.name;
      this.locations = this.locations.filter(
        (location) => location.id !== this.locationToDelete.id
      );
      this.cancelDelete();
      this.showNotice(`Đã xóa địa điểm "${deletedLocationName}".`, "success");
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

<style scoped>
.locations-page {
  max-width: 1440px;
  margin: 0 auto;
  color: #2b2520;
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 26px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #a77c32;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

h1,
h2,
p {
  margin-top: 0;
}

.page-header h1 {
  margin-bottom: 8px;
  color: #2b2520;
  font-size: 30px;
  line-height: 1.2;
}

.page-description {
  margin-bottom: 0;
  color: #786d62;
  font-size: 14px;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 38px;
  padding: 9px 14px;
  border: 1px solid transparent;
  border-radius: 7px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;
}

.button:focus-visible,
.modal-close:focus-visible,
.notice-close:focus-visible {
  outline: 3px solid rgba(179, 142, 68, 0.35);
  outline-offset: 2px;
}

.button-primary {
  color: #fff;
  background: #2b2520;
  border-color: #2b2520;
}

.button-primary:hover {
  background: #463a2e;
  border-color: #463a2e;
}

.button-secondary {
  color: #5c5248;
  background: #fff;
  border-color: #ded8ce;
}

.button-secondary:hover {
  background: #f7f3ed;
  border-color: #bca77e;
}

.button-danger {
  color: #a33030;
  background: #fff;
  border-color: #e7c7c7;
}

.button-danger:hover {
  color: #fff;
  background: #a33030;
  border-color: #a33030;
}

.notice {
  position: fixed;
  z-index: 120;
  top: 78px;
  right: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: min(460px, calc(100vw - 32px));
  padding: 12px 16px;
  border: 1px solid;
  border-radius: 8px;
  box-shadow: 0 8px 26px rgba(43, 37, 32, 0.12);
  font-size: 14px;
}

.notice-success {
  color: #256246;
  background: #eff8f2;
  border-color: #c7e5d1;
}

.notice-error {
  color: #9c2f2f;
  background: #fff4f2;
  border-color: #f0c9c4;
}

.notice-close,
.modal-close {
  display: inline-grid;
  flex: 0 0 auto;
  place-items: center;
  padding: 0;
  border: 0;
  color: inherit;
  background: transparent;
  font: inherit;
  cursor: pointer;
}

.notice-close {
  width: 26px;
  height: 26px;
  font-size: 21px;
}

.locations-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.search-field {
  display: block;
  width: min(100%, 420px);
}

.search-field input,
.form-field input,
.form-field textarea {
  width: 100%;
  min-height: 42px;
  padding: 10px 12px;
  border: 1px solid #ded8ce;
  border-radius: 7px;
  color: #2b2520;
  background: #fff;
  font: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  box-sizing: border-box;
}

.search-field input:focus,
.form-field input:focus,
.form-field textarea:focus {
  border-color: #b38e44;
  box-shadow: 0 0 0 3px rgba(179, 142, 68, 0.13);
}

.search-field input::placeholder,
.form-field input::placeholder,
.form-field textarea::placeholder {
  color: #a3988c;
}

.result-count {
  margin: 0;
  color: #786d62;
  font-size: 13px;
  white-space: nowrap;
}

.table-card {
  overflow: hidden;
  border: 1px solid #e8e2d9;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 4px 18px rgba(43, 37, 32, 0.04);
}

.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: 14px 16px;
  border-bottom: 1px solid #eee9e1;
  vertical-align: middle;
}

th {
  color: #756758;
  background: #faf8f5;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
}

td {
  color: #51483f;
  font-size: 13px;
}

tbody tr:last-child td {
  border-bottom: 0;
}

tbody tr:hover {
  background: #fdfcf9;
}

.location-id {
  color: #8c7e70;
  font-variant-numeric: tabular-nums;
}

.location-name {
  min-width: 165px;
  color: #2b2520;
  font-weight: 600;
}

.location-image {
  display: block;
  width: 76px;
  height: 54px;
  border-radius: 6px;
  background: #f4eee6;
  object-fit: cover;
}

.location-description {
  min-width: 250px;
  max-width: 360px;
  color: #786d62;
  line-height: 1.5;
}

.row-actions {
  display: flex;
  gap: 7px;
}

.row-actions .button {
  min-height: 32px;
  padding: 6px 10px;
  font-size: 12px;
}

.empty-state {
  display: grid;
  justify-items: center;
  padding: 58px 20px;
  border: 1px dashed #d9cdb8;
  border-radius: 10px;
  color: #786d62;
  background: #fff;
  text-align: center;
}

.empty-state-icon {
  display: grid;
  width: 48px;
  height: 48px;
  margin-bottom: 14px;
  place-items: center;
  border-radius: 50%;
  color: #a77c32;
  background: #f5efe3;
  font-size: 24px;
}

.empty-state h2 {
  margin-bottom: 8px;
  color: #2b2520;
  font-size: 18px;
}

.empty-state p {
  margin-bottom: 18px;
  font-size: 14px;
}

.modal-backdrop {
  position: fixed;
  z-index: 100;
  inset: 0;
  display: grid;
  overflow-y: auto;
  padding: 24px 16px;
  place-items: center;
  background: rgba(25, 22, 19, 0.55);
}

.modal-panel {
  width: min(100%, 620px);
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  padding: 24px;
  border: 1px solid #e8e2d9;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 18px 55px rgba(25, 22, 19, 0.2);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 20px;
}

.modal-header h2 {
  margin-bottom: 0;
  color: #2b2520;
  font-size: 21px;
}

.modal-close {
  width: 30px;
  height: 30px;
  border-radius: 6px;
  color: #786d62;
  font-size: 25px;
  line-height: 1;
}

.modal-close:hover {
  color: #2b2520;
  background: #f5f1eb;
}

.location-form {
  display: grid;
  gap: 16px;
}

.form-field label {
  display: block;
  margin-bottom: 7px;
  color: #51483f;
  font-size: 13px;
  font-weight: 600;
}

.form-field label span {
  color: #b43e36;
}

.form-field textarea {
  min-height: 86px;
  resize: vertical;
}

.field-help {
  margin: 6px 0 0;
  color: #8c7e70;
  font-size: 12px;
  line-height: 1.5;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}

.confirm-panel {
  width: min(100%, 460px);
}

.confirm-message {
  margin-bottom: 24px;
  color: #62574c;
  font-size: 14px;
  line-height: 1.6;
}

.confirm-message strong {
  color: #2b2520;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}

@media (max-width: 700px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-header .button {
    width: 100%;
  }

  .locations-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .search-field {
    width: 100%;
  }
}

@media (max-width: 520px) {
  .page-header h1 {
    font-size: 25px;
  }

  .modal-panel {
    padding: 20px 16px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions .button {
    width: 100%;
  }
}
</style>

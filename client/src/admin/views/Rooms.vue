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

    <div v-if="filteredRooms.length" class="table-card">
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
                  class="room-image"
                  :src="room.image"
                  :alt="`Ảnh của ${room.name}`"
                />
              </td>
              <td class="room-price">{{ formatPrice(room.price) }}</td>
              <td>{{ room.guests }} khách</td>
              <td>{{ room.location }}</td>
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
      @click.self="closeForm"
      @keydown.esc="closeForm"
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
            @click="closeForm"
          >
            ×
          </button>
        </header>

        <form class="room-form" novalidate @submit.prevent="saveRoom">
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

          <div class="form-field">
            <label for="room-location">Địa điểm <span>*</span></label>
            <select id="room-location" v-model="roomForm.location" required>
              <option disabled value="">Chọn địa điểm</option>
              <option
                v-for="location in locations"
                :key="location"
                :value="location"
              >
                {{ location }}
              </option>
            </select>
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
            <label for="room-image">Đường dẫn hình ảnh <span>*</span></label>
            <input
              id="room-image"
              v-model="roomForm.image"
              type="url"
              placeholder="https://example.com/hinh-anh.jpg"
              required
            />
            <p class="field-help">
              Nhập đường dẫn hình ảnh bắt đầu bằng http:// hoặc https://.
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
              {{ editingRoomId === null ? "Lưu phòng" : "Lưu thay đổi" }}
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
            @click="cancelDelete"
          >
            Hủy
          </button>
          <button
            class="button button-danger"
            type="button"
            @click="confirmDelete"
          >
            Xóa phòng
          </button>
        </footer>
      </section>
    </div>
  </section>
</template>

<script>
export default {
  name: "Rooms",
  data() {
    return {
      rooms: [
        {
          id: 101,
          name: "Phòng nghỉ hướng biển",
          image:
            "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=480",
          price: 1800000,
          guests: 2,
          location: "Đà Nẵng",
          description: "Phòng nghỉ thoáng mát với ban công hướng biển.",
        },
        {
          id: 102,
          name: "Villa vườn thông",
          image:
            "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=480",
          price: 3200000,
          guests: 6,
          location: "Đà Lạt",
          description: "Không gian riêng tư giữa khu vườn thông xanh mát.",
        },
        {
          id: 103,
          name: "Phòng nghỉ trung tâm",
          image:
            "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=480",
          price: 950000,
          guests: 2,
          location: "Hà Nội",
          description: "Thuận tiện di chuyển đến các điểm tham quan.",
        },
        {
          id: 104,
          name: "Căn hộ gia đình",
          image:
            "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=480",
          price: 2400000,
          guests: 4,
          location: "Thành phố Hồ Chí Minh",
          description: "Căn hộ rộng rãi phù hợp cho gia đình nhỏ.",
        },
      ],
      locations: ["Đà Nẵng", "Đà Lạt", "Hà Nội", "Thành phố Hồ Chí Minh"],
      searchQuery: "",
      isFormOpen: false,
      editingRoomId: null,
      roomForm: {
        name: "",
        image: "",
        price: "",
        guests: "",
        location: "",
        description: "",
      },
      isDeleteConfirmOpen: false,
      roomToDelete: null,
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
  methods: {
    normalizeSearchText(value) {
      return String(value || "")
        .toLocaleLowerCase("vi")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
    },
    formatPrice(price) {
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
      }).format(price);
    },
    createEmptyRoom() {
      return {
        name: "",
        image: "",
        price: "",
        guests: "",
        location: "",
        description: "",
      };
    },
    openCreateForm() {
      this.clearNotice();
      this.editingRoomId = null;
      this.roomForm = this.createEmptyRoom();
      this.isFormOpen = true;
    },
    openEditForm(room) {
      this.clearNotice();
      this.editingRoomId = room.id;
      this.roomForm = { ...room };
      this.isFormOpen = true;
    },
    closeForm() {
      this.isFormOpen = false;
      this.editingRoomId = null;
      this.roomForm = this.createEmptyRoom();
    },
    validateRoomForm() {
      if (!this.roomForm.name || !this.roomForm.name.trim()) {
        return "Vui lòng nhập tên phòng.";
      }

      const price = Number(this.roomForm.price);
      if (!Number.isInteger(price) || price <= 0) {
        return "Giá tiền phải là số nguyên lớn hơn 0.";
      }

      const guests = Number(this.roomForm.guests);
      if (!Number.isInteger(guests) || guests < 1) {
        return "Số khách tối đa phải là số nguyên lớn hơn 0.";
      }

      if (!this.locations.includes(this.roomForm.location)) {
        return "Vui lòng chọn địa điểm hợp lệ.";
      }

      const image = this.roomForm.image.trim();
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
    saveRoom() {
      const validationMessage = this.validateRoomForm();
      if (validationMessage) {
        this.showNotice(validationMessage, "error");
        return;
      }

      const roomData = {
        name: this.roomForm.name.trim(),
        image: this.roomForm.image.trim(),
        price: Number(this.roomForm.price),
        guests: Number(this.roomForm.guests),
        location: this.roomForm.location,
        description: this.roomForm.description.trim(),
      };

      if (this.editingRoomId !== null) {
        this.rooms = this.rooms.map((room) =>
          room.id === this.editingRoomId ? { ...room, ...roomData } : room
        );
        this.closeForm();
        this.showNotice("Đã cập nhật thông tin phòng.", "success");
        return;
      }

      const nextId =
        this.rooms.reduce(
          (highestId, room) => Math.max(highestId, room.id),
          0
        ) + 1;
      this.rooms.unshift({ id: nextId, ...roomData });
      this.closeForm();
      this.showNotice("Đã thêm phòng mới.", "success");
    },
    requestDelete(room) {
      this.clearNotice();
      this.roomToDelete = room;
      this.isDeleteConfirmOpen = true;
    },
    cancelDelete() {
      this.isDeleteConfirmOpen = false;
      this.roomToDelete = null;
    },
    confirmDelete() {
      if (!this.roomToDelete) return;

      const deletedRoomName = this.roomToDelete.name;
      this.rooms = this.rooms.filter(
        (room) => room.id !== this.roomToDelete.id
      );
      this.cancelDelete();
      this.showNotice(`Đã xóa phòng "${deletedRoomName}".`, "success");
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
.rooms-page {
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

.rooms-toolbar {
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
.form-field select,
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
.form-field select:focus,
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
  min-width: 840px;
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

.room-id {
  color: #8c7e70;
  font-variant-numeric: tabular-nums;
}

.room-name {
  min-width: 185px;
  color: #2b2520;
  font-weight: 600;
}

.room-image {
  display: block;
  width: 76px;
  height: 54px;
  border-radius: 6px;
  background: #f4eee6;
  object-fit: cover;
}

.room-price {
  color: #725624;
  font-weight: 700;
  white-space: nowrap;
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

.room-form {
  display: grid;
  gap: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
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

  .rooms-toolbar {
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

  .form-row {
    grid-template-columns: 1fr;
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

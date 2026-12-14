<template>
  <section class="users-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">QUẢN LÝ TÀI KHOẢN</p>
        <h1>Quản lý người dùng</h1>
        <p class="page-description">
          Xem và cập nhật thông tin tài khoản trong hệ thống.
        </p>
      </div>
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

    <div class="users-toolbar">
      <label class="search-field" for="user-search">
        <span class="visually-hidden">Tìm kiếm theo tên hoặc email</span>
        <input
          id="user-search"
          v-model="searchQuery"
          type="search"
          placeholder="Tìm theo họ tên hoặc email..."
        />
      </label>
      <p class="result-count">
        {{ filteredUsers.length }} / {{ users.length }} người dùng
      </p>
    </div>

    <div v-if="filteredUsers.length" class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Họ tên</th>
              <th scope="col">Email</th>
              <th scope="col">Số điện thoại</th>
              <th scope="col">Loại tài khoản</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in filteredUsers" :key="user.id">
              <td class="user-id">#{{ user.id }}</td>
              <td class="user-name">{{ user.name }}</td>
              <td class="user-email">{{ user.email }}</td>
              <td>{{ user.phone }}</td>
              <td>
                <span
                  class="account-badge"
                  :class="`account-${user.type.toLowerCase()}`"
                >
                  {{ accountTypeLabel(user.type) }}
                </span>
              </td>
              <td>
                <div class="row-actions">
                  <button
                    class="button button-secondary"
                    type="button"
                    :aria-label="`Xem chi tiết ${user.name}`"
                    @click="viewUser(user)"
                  >
                    Xem
                  </button>
                  <button
                    class="button button-secondary"
                    type="button"
                    :aria-label="`Chỉnh sửa ${user.name}`"
                    @click="openEditForm(user)"
                  >
                    Sửa
                  </button>
                  <button
                    class="button button-danger"
                    type="button"
                    :aria-label="`Xóa ${user.name}`"
                    @click="requestDelete(user)"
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
      <div class="empty-state-icon" aria-hidden="true">♙</div>
      <h2>
        {{
          searchQuery.trim()
            ? "Không tìm thấy người dùng"
            : "Chưa có người dùng"
        }}
      </h2>
      <p>
        {{
          searchQuery.trim()
            ? "Không có tài khoản nào khớp với tên hoặc email đã nhập."
            : "Danh sách người dùng hiện chưa có dữ liệu."
        }}
      </p>
    </div>

    <div
      v-if="selectedUser"
      class="modal-backdrop"
      @click.self="closeDetails"
      @keydown.esc="closeDetails"
    >
      <section
        class="modal-panel details-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
      >
        <header class="modal-header">
          <div>
            <p class="eyebrow">HỒ SƠ TÀI KHOẢN</p>
            <h2 id="user-details-title">Chi tiết người dùng</h2>
          </div>
          <button
            class="modal-close"
            type="button"
            aria-label="Đóng chi tiết"
            @click="closeDetails"
          >
            ×
          </button>
        </header>

        <dl class="user-details">
          <div>
            <dt>ID</dt>
            <dd>#{{ selectedUser.id }}</dd>
          </div>
          <div>
            <dt>Họ tên</dt>
            <dd>{{ selectedUser.name }}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{{ selectedUser.email }}</dd>
          </div>
          <div>
            <dt>Số điện thoại</dt>
            <dd>{{ selectedUser.phone }}</dd>
          </div>
          <div>
            <dt>Loại tài khoản</dt>
            <dd>{{ accountTypeLabel(selectedUser.type) }}</dd>
          </div>
        </dl>

        <footer class="form-actions">
          <button
            class="button button-secondary"
            type="button"
            @click="closeDetails"
          >
            Đóng
          </button>
          <button
            class="button button-primary"
            type="button"
            @click="editSelectedUser"
          >
            Chỉnh sửa
          </button>
        </footer>
      </section>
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
        aria-labelledby="user-form-title"
      >
        <header class="modal-header">
          <div>
            <p class="eyebrow">THÔNG TIN TÀI KHOẢN</p>
            <h2 id="user-form-title">Chỉnh sửa người dùng</h2>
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

        <form class="user-form" novalidate @submit.prevent="saveUser">
          <div class="form-field">
            <label for="user-name">Họ tên <span>*</span></label>
            <input
              id="user-name"
              v-model="userForm.name"
              type="text"
              maxlength="120"
              placeholder="Nhập họ tên"
              required
            />
          </div>

          <div class="form-field">
            <label for="user-email">Email <span>*</span></label>
            <input
              id="user-email"
              v-model="userForm.email"
              type="email"
              maxlength="254"
              placeholder="ten@example.com"
              required
            />
          </div>

          <div class="form-field">
            <label for="user-phone">Số điện thoại <span>*</span></label>
            <input
              id="user-phone"
              v-model="userForm.phone"
              type="tel"
              maxlength="30"
              placeholder="Nhập số điện thoại"
              required
            />
          </div>

          <div class="form-field">
            <label for="user-type">Loại tài khoản <span>*</span></label>
            <select id="user-type" v-model="userForm.type" required>
              <option value="CLIENT">Người dùng</option>
              <option value="ADMIN">Quản trị viên</option>
            </select>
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
              Lưu thay đổi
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
        aria-labelledby="delete-user-title"
      >
        <header class="modal-header">
          <div>
            <p class="eyebrow">XÁC NHẬN THAO TÁC</p>
            <h2 id="delete-user-title">Xóa người dùng</h2>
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
          Bạn có chắc muốn xóa tài khoản
          <strong>{{ userToDelete && userToDelete.name }}</strong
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
            Xóa người dùng
          </button>
        </footer>
      </section>
    </div>
  </section>
</template>

<script>
export default {
  name: "Users",
  data() {
    return {
      users: [
        {
          id: 1,
          name: "Nguyễn Thùy Linh",
          email: "linh.nguyen@example.com",
          phone: "0901 234 567",
          type: "CLIENT",
        },
        {
          id: 2,
          name: "Trần Minh Khoa",
          email: "khoa.tran@example.com",
          phone: "0912 345 678",
          type: "CLIENT",
        },
        {
          id: 3,
          name: "Lê Ngọc Anh",
          email: "anh.le@example.com",
          phone: "0934 567 890",
          type: "ADMIN",
        },
        {
          id: 4,
          name: "Phạm Quốc Bảo",
          email: "bao.pham@example.com",
          phone: "0987 654 321",
          type: "CLIENT",
        },
      ],
      searchQuery: "",
      selectedUser: null,
      isFormOpen: false,
      editingUserId: null,
      userForm: {
        name: "",
        email: "",
        phone: "",
        type: "CLIENT",
      },
      isDeleteConfirmOpen: false,
      userToDelete: null,
      notice: {
        message: "",
        type: "success",
      },
    };
  },
  computed: {
    filteredUsers() {
      const query = this.normalizeSearchText(this.searchQuery.trim());
      if (!query) return this.users;

      return this.users.filter((user) =>
        [user.name, user.email].some((value) =>
          this.normalizeSearchText(value).includes(query)
        )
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
    accountTypeLabel(type) {
      return type === "ADMIN" ? "Quản trị viên" : "Người dùng";
    },
    viewUser(user) {
      this.clearNotice();
      this.selectedUser = { ...user };
    },
    closeDetails() {
      this.selectedUser = null;
    },
    editSelectedUser() {
      if (!this.selectedUser) return;
      this.openEditForm(this.selectedUser);
      this.closeDetails();
    },
    openEditForm(user) {
      this.clearNotice();
      this.editingUserId = user.id;
      this.userForm = { ...user };
      this.isFormOpen = true;
    },
    closeForm() {
      this.isFormOpen = false;
      this.editingUserId = null;
      this.userForm = {
        name: "",
        email: "",
        phone: "",
        type: "CLIENT",
      };
    },
    validateUserForm() {
      if (!this.userForm.name || !this.userForm.name.trim()) {
        return "Vui lòng nhập họ tên.";
      }

      const email = this.userForm.email.trim();
      if (!email) {
        return "Vui lòng nhập email.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Vui lòng nhập địa chỉ email hợp lệ.";
      }

      if (!this.userForm.phone || !this.userForm.phone.trim()) {
        return "Vui lòng nhập số điện thoại.";
      }

      if (!["CLIENT", "ADMIN"].includes(this.userForm.type)) {
        return "Vui lòng chọn loại tài khoản hợp lệ.";
      }

      return "";
    },
    saveUser() {
      const validationMessage = this.validateUserForm();
      if (validationMessage) {
        this.showNotice(validationMessage, "error");
        return;
      }

      const updatedUser = {
        name: this.userForm.name.trim(),
        email: this.userForm.email.trim().toLocaleLowerCase("vi"),
        phone: this.userForm.phone.trim(),
        type: this.userForm.type,
      };

      this.users = this.users.map((user) =>
        user.id === this.editingUserId ? { ...user, ...updatedUser } : user
      );
      this.closeForm();
      this.showNotice("Đã cập nhật thông tin người dùng.", "success");
    },
    requestDelete(user) {
      this.clearNotice();
      this.userToDelete = user;
      this.isDeleteConfirmOpen = true;
    },
    cancelDelete() {
      this.isDeleteConfirmOpen = false;
      this.userToDelete = null;
    },
    confirmDelete() {
      if (!this.userToDelete) return;

      const deletedUserName = this.userToDelete.name;
      this.users = this.users.filter(
        (user) => user.id !== this.userToDelete.id
      );
      this.cancelDelete();
      this.showNotice(`Đã xóa tài khoản "${deletedUserName}".`, "success");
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
.users-page {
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

.users-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.search-field {
  display: block;
  flex: 1 1 260px;
  max-width: 440px;
  min-width: 0;
}

.search-field input,
.form-field input,
.form-field select {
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
.form-field select:focus {
  border-color: #b38e44;
  box-shadow: 0 0 0 3px rgba(179, 142, 68, 0.13);
}

.search-field input::placeholder,
.form-field input::placeholder {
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
  min-width: 940px;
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

.user-id {
  color: #8c7e70;
  font-variant-numeric: tabular-nums;
}

.user-name {
  min-width: 170px;
  color: #2b2520;
  font-weight: 600;
}

.user-email {
  min-width: 210px;
}

.account-badge {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.account-client {
  color: #42644e;
  background: #edf5ef;
}

.account-admin {
  color: #735921;
  background: #f7f0df;
}

.row-actions {
  display: flex;
  gap: 6px;
}

.row-actions .button {
  min-height: 32px;
  padding: 6px 9px;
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
  margin-bottom: 0;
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
  width: min(100%, 560px);
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  padding: 24px;
  border: 1px solid #e8e2d9;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 18px 55px rgba(25, 22, 19, 0.2);
}

.details-panel {
  width: min(100%, 520px);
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

.user-form {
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

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}

.user-details {
  display: grid;
  gap: 0;
  margin: 0 0 22px;
}

.user-details div {
  display: grid;
  grid-template-columns: minmax(120px, 0.8fr) minmax(0, 1.2fr);
  gap: 16px;
  padding: 13px 0;
  border-bottom: 1px solid #eee9e1;
}

.user-details div:last-child {
  border-bottom: 0;
}

.user-details dt {
  color: #786d62;
  font-size: 13px;
}

.user-details dd {
  margin: 0;
  color: #2b2520;
  font-size: 14px;
  font-weight: 600;
  overflow-wrap: anywhere;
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

  .users-toolbar {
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

  .user-details div {
    grid-template-columns: 1fr;
    gap: 5px;
  }
}
</style>

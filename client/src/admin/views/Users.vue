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
        v-if="loadError && users.length > 0"
        class="notice-retry"
        type="button"
        :disabled="isLoading"
        @click="loadUsers"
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

    <div v-if="isLoading" class="empty-state" role="status">
      <h2>Đang tải danh sách người dùng...</h2>
    </div>

    <div
      v-else-if="loadError && users.length === 0"
      class="empty-state"
      role="alert"
    >
      <h2>Không thể tải danh sách người dùng</h2>
      <p>{{ loadError }}</p>
      <button class="button button-secondary" type="button" @click="loadUsers">
        Thử tải lại
      </button>
    </div>

    <div v-else-if="filteredUsers.length" class="table-card">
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
              <td class="user-name">{{ user.name || "—" }}</td>
              <td class="user-email">{{ user.email || "—" }}</td>
              <td>{{ user.phone || "—" }}</td>
              <td>
                <span
                  class="account-badge"
                  :class="accountTypeClass(user.type)"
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

        <p v-if="isDetailLoading" class="field-help" role="status">
          Đang tải thông tin người dùng...
        </p>
        <div v-else-if="detailError" class="empty-state" role="alert">
          <p>{{ detailError }}</p>
          <button
            class="button button-secondary"
            type="button"
            @click="loadUserDetail(selectedUser.id)"
          >
            Thử tải lại
          </button>
        </div>
        <template v-else>
          <dl class="user-details">
            <div>
              <dt>ID</dt>
              <dd>#{{ selectedUser.id }}</dd>
            </div>
            <div>
              <dt>Họ tên</dt>
              <dd>{{ selectedUser.name || "—" }}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{{ selectedUser.email || "—" }}</dd>
            </div>
            <div>
              <dt>Số điện thoại</dt>
              <dd>{{ selectedUser.phone || "—" }}</dd>
            </div>
            <div>
              <dt>Loại tài khoản</dt>
              <dd>{{ accountTypeLabel(selectedUser.type) }}</dd>
            </div>
            <div>
              <dt>Ngày sinh</dt>
              <dd>{{ selectedUser.birthday || "—" }}</dd>
            </div>
            <div>
              <dt>Giới tính</dt>
              <dd>
                {{ selectedUser.gender === null ? "—" : selectedUser.gender }}
              </dd>
            </div>
            <div>
              <dt>Địa chỉ</dt>
              <dd>{{ selectedUser.address || "—" }}</dd>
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
        </template>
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
          <p v-if="formError" class="form-error" role="alert">
            {{ formError }}
          </p>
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
            <label for="user-email">Email</label>
            <input
              id="user-email"
              v-model="userForm.email"
              type="email"
              maxlength="254"
              readonly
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
            <label for="user-birthday">Ngày sinh</label>
            <input id="user-birthday" v-model="userForm.birthday" type="date" />
          </div>

          <div class="form-field">
            <label for="user-gender">Giới tính (giá trị API)</label>
            <select id="user-gender" v-model="userForm.gender">
              <option :value="null" disabled>Chưa có dữ liệu</option>
              <option :value="true">true</option>
              <option :value="false">false</option>
            </select>
            <p class="field-help">
              Swagger chỉ xác định trường này là boolean, không mô tả ý nghĩa
              của từng giá trị.
            </p>
          </div>

          <div class="form-field">
            <label for="user-address">Địa chỉ</label>
            <input
              id="user-address"
              v-model="userForm.address"
              type="text"
              maxlength="255"
              placeholder="Nhập địa chỉ"
            />
          </div>

          <div class="form-field">
            <label for="user-type">Loại tài khoản</label>
            <input
              id="user-type"
              :value="accountTypeLabel(userForm.type)"
              type="text"
              readonly
            />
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
              {{ isSaving ? "Đang lưu..." : "Lưu thay đổi" }}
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
            :disabled="isDeleting"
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
        <p v-if="deleteError" class="form-error" role="alert">
          {{ deleteError }}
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
            {{ isDeleting ? "Đang xóa..." : "Xóa người dùng" }}
          </button>
        </footer>
      </section>
    </div>
  </section>
</template>

<script>
import {
  deleteUserAPI,
  getUserDetailAPI,
  getUserListAPI,
  updateUserAPI,
} from "../../api/auth";

export default {
  name: "Users",
  data() {
    return {
      users: [],
      isLoading: true,
      loadError: "",
      searchQuery: "",
      selectedUser: null,
      isDetailLoading: false,
      detailError: "",
      detailRequestId: 0,
      isFormOpen: false,
      editingUserId: null,
      isSaving: false,
      formError: "",
      userForm: {
        name: "",
        email: "",
        phone: "",
        type: null,
        birthday: "",
        gender: null,
        address: "",
      },
      isDeleteConfirmOpen: false,
      userToDelete: null,
      isDeleting: false,
      deleteError: "",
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
  mounted() {
    this.loadUsers();
  },
  methods: {
    normalizeSearchText(value) {
      return String(value || "")
        .toLocaleLowerCase("vi")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
    },
    normalizeUser(user) {
      if (
        !user ||
        typeof user !== "object" ||
        Array.isArray(user) ||
        user.id === undefined ||
        user.id === null
      ) {
        throw new TypeError("API không trả về thông tin người dùng hợp lệ.");
      }
      return {
        id: user.id,
        name: typeof user.name === "string" ? user.name : "",
        email: typeof user.email === "string" ? user.email : "",
        phone: typeof user.phone === "string" ? user.phone : "",
        type: typeof user.type === "string" ? user.type : null,
        birthday:
          typeof user.birthday === "string" ? user.birthday.slice(0, 10) : "",
        gender: typeof user.gender === "boolean" ? user.gender : null,
        address: typeof user.address === "string" ? user.address : "",
      };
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
    async loadUsers() {
      const hadLoadError = Boolean(this.loadError);
      this.isLoading = true;
      this.loadError = "";
      if (hadLoadError && this.notice.type === "error") this.clearNotice();

      const pageSize = 10;
      const users = [];
      const seenUserIds = new Set();
      let page = 1;
      let hasNextPage = true;
      try {
        while (hasNextPage) {
          const response = await getUserListAPI({
            page,
            limit: pageSize,
          });
          if (!Array.isArray(response)) {
            throw new TypeError(
              "API người dùng không trả về danh sách hợp lệ."
            );
          }
          let addedUsers = 0;
          response.forEach((user) => {
            const normalizedUser = this.normalizeUser(user);
            const id = String(normalizedUser.id);
            if (!seenUserIds.has(id)) {
              seenUserIds.add(id);
              users.push(normalizedUser);
              addedUsers += 1;
            }
          });
          if (response.length < pageSize) {
            hasNextPage = false;
          } else if (addedUsers === 0) {
            throw new TypeError("Phân trang API người dùng không tiến triển.");
          } else {
            page += 1;
          }
        }

        this.users = users;
        if (this.notice.type === "error") this.clearNotice();
        return true;
      } catch (error) {
        this.loadError = this.getApiErrorMessage(
          error,
          "Không thể tải danh sách người dùng."
        );
        this.showNotice(this.loadError, "error");
        return false;
      } finally {
        this.isLoading = false;
      }
    },
    accountTypeLabel(type) {
      if (type === "ADMIN") return "Quản trị viên";
      if (type === "CLIENT" || type === "USER") return "Người dùng";
      return "Chưa xác định";
    },
    accountTypeClass(type) {
      if (type === "ADMIN") return "account-admin";
      if (type === "CLIENT" || type === "USER") return "account-client";
      return "account-unknown";
    },
    async viewUser(user) {
      this.clearNotice();
      this.selectedUser = this.normalizeUser(user);
      await this.loadUserDetail(user.id);
    },
    async loadUserDetail(userId) {
      const requestId = this.detailRequestId + 1;
      this.detailRequestId = requestId;
      this.isDetailLoading = true;
      this.detailError = "";
      try {
        const detail = await getUserDetailAPI(userId);
        const normalizedUser = this.normalizeUser(detail);
        if (String(normalizedUser.id) !== String(userId)) {
          throw new TypeError("API trả về người dùng không khớp ID yêu cầu.");
        }
        if (
          this.detailRequestId === requestId &&
          this.selectedUser &&
          String(this.selectedUser.id) === String(userId)
        ) {
          this.selectedUser = normalizedUser;
        }
      } catch (error) {
        if (this.detailRequestId === requestId) {
          this.detailError = this.getApiErrorMessage(
            error,
            "Không thể tải thông tin người dùng."
          );
        }
      } finally {
        if (this.detailRequestId === requestId) {
          this.isDetailLoading = false;
        }
      }
    },
    closeDetails() {
      this.detailRequestId += 1;
      this.selectedUser = null;
      this.isDetailLoading = false;
      this.detailError = "";
    },
    editSelectedUser() {
      if (!this.selectedUser) return;
      this.openEditForm(this.selectedUser);
      this.closeDetails();
    },
    openEditForm(user) {
      this.clearNotice();
      this.formError = "";
      this.editingUserId = user.id;
      this.userForm = {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        type: user.type,
        birthday: user.birthday || "",
        gender: user.gender,
        address: user.address || "",
      };
      this.isFormOpen = true;
    },
    closeForm() {
      if (this.isSaving) return;
      this.isFormOpen = false;
      this.editingUserId = null;
      this.formError = "";
      this.userForm = {
        name: "",
        email: "",
        phone: "",
        type: null,
        birthday: "",
        gender: null,
        address: "",
      };
    },
    validateUserForm() {
      if (!this.userForm.name || !this.userForm.name.trim()) {
        return "Vui lòng nhập họ tên.";
      }

      if (!this.userForm.phone || !this.userForm.phone.trim()) {
        return "Vui lòng nhập số điện thoại.";
      }

      if (
        this.userForm.gender !== null &&
        typeof this.userForm.gender !== "boolean"
      ) {
        return "Giá trị giới tính phải là true hoặc false.";
      }

      return "";
    },
    async saveUser() {
      if (this.isSaving) return;
      const validationMessage = this.validateUserForm();
      if (validationMessage) {
        this.formError = validationMessage;
        return;
      }

      const updatedUser = {
        name: this.userForm.name.trim(),
        phone: this.userForm.phone.trim(),
        birthday: this.userForm.birthday,
        address: this.userForm.address.trim(),
      };

      if (typeof this.userForm.gender === "boolean") {
        updatedUser.gender = this.userForm.gender;
      }

      this.isSaving = true;
      this.formError = "";
      try {
        await updateUserAPI(this.editingUserId, updatedUser);
        this.isSaving = false;
        this.closeForm();
        const refreshed = await this.loadUsers();
        if (refreshed) {
          this.showNotice("Đã cập nhật thông tin người dùng.", "success");
        } else {
          this.showNotice(
            `Đã cập nhật người dùng nhưng không thể tải lại danh sách. ${this.loadError}`,
            "error"
          );
        }
      } catch (error) {
        this.formError = this.getApiErrorMessage(
          error,
          "Không thể cập nhật người dùng."
        );
      } finally {
        this.isSaving = false;
      }
    },
    requestDelete(user) {
      this.clearNotice();
      this.deleteError = "";
      this.userToDelete = user;
      this.isDeleteConfirmOpen = true;
    },
    cancelDelete() {
      if (this.isDeleting) return;
      this.isDeleteConfirmOpen = false;
      this.userToDelete = null;
      this.deleteError = "";
    },
    async confirmDelete() {
      if (!this.userToDelete || this.isDeleting) return;
      const deletedUserName = this.userToDelete.name;
      const userId = this.userToDelete.id;
      this.isDeleting = true;
      this.deleteError = "";
      try {
        await deleteUserAPI(userId);
        this.isDeleteConfirmOpen = false;
        this.userToDelete = null;
        const refreshed = await this.loadUsers();
        if (refreshed) {
          this.showNotice(`Đã xóa tài khoản "${deletedUserName}".`, "success");
        } else {
          this.showNotice(
            `Đã xóa người dùng nhưng không thể tải lại danh sách. ${this.loadError}`,
            "error"
          );
        }
      } catch (error) {
        this.deleteError = this.getApiErrorMessage(
          error,
          "Không thể xóa người dùng."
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

<style scoped src="../styles/users.css"></style>
<style scoped src="../styles/admin-crud.css"></style>

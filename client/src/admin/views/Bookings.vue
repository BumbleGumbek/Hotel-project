<template>
  <section class="bookings-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">QUẢN LÝ LƯU TRÚ</p>
        <h1>Quản lý đặt phòng</h1>
        <p class="page-description">
          Theo dõi thông tin và tình trạng các lượt đặt phòng.
        </p>
      </div>
    </header>

    <div class="bookings-toolbar">
      <label class="search-field" for="booking-search">
        <span class="visually-hidden"
          >Tìm theo mã đặt phòng hoặc tên khách</span
        >
        <input
          id="booking-search"
          v-model="searchQuery"
          type="search"
          placeholder="Tìm theo mã đặt phòng hoặc tên khách..."
        />
      </label>
      <label class="status-filter" for="booking-status">
        <span class="visually-hidden">Lọc theo trạng thái</span>
        <select id="booking-status" v-model="statusFilter">
          <option
            v-for="option in statusOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
      </label>
      <p class="result-count">
        {{ filteredBookings.length }} / {{ bookings.length }} lượt đặt
      </p>
    </div>

    <div v-if="filteredBookings.length" class="table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Mã đặt phòng</th>
              <th scope="col">Tên khách hàng</th>
              <th scope="col">Tên phòng</th>
              <th scope="col">Ngày nhận phòng</th>
              <th scope="col">Ngày trả phòng</th>
              <th scope="col">Tổng tiền</th>
              <th scope="col">Trạng thái</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="booking in filteredBookings" :key="booking.code">
              <td class="booking-code">{{ booking.code }}</td>
              <td class="customer-name">{{ booking.customerName }}</td>
              <td class="room-name">{{ booking.roomName }}</td>
              <td>{{ formatDate(booking.checkIn) }}</td>
              <td>{{ formatDate(booking.checkOut) }}</td>
              <td class="booking-total">{{ formatCurrency(booking.total) }}</td>
              <td>
                <span
                  class="status-badge"
                  :class="`status-${booking.status.toLowerCase()}`"
                >
                  {{ statusLabel(booking.status) }}
                </span>
              </td>
              <td>
                <button
                  class="button button-secondary"
                  type="button"
                  :aria-label="`Xem chi tiết đặt phòng ${booking.code}`"
                  @click="viewBooking(booking)"
                >
                  Chi tiết
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-state-icon" aria-hidden="true">⌂</div>
      <h2>
        {{
          searchQuery.trim() || statusFilter !== "ALL"
            ? "Không tìm thấy lượt đặt phòng"
            : "Chưa có lượt đặt phòng"
        }}
      </h2>
      <p>
        {{
          searchQuery.trim() || statusFilter !== "ALL"
            ? "Thử thay đổi từ khóa tìm kiếm hoặc trạng thái lọc."
            : "Danh sách đặt phòng hiện chưa có dữ liệu."
        }}
      </p>
    </div>

    <div
      v-if="selectedBooking"
      class="modal-backdrop"
      @click.self="closeDetails"
      @keydown.esc="closeDetails"
    >
      <section
        class="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-details-title"
      >
        <header class="modal-header">
          <div>
            <p class="eyebrow">THÔNG TIN ĐẶT PHÒNG</p>
            <h2 id="booking-details-title">Chi tiết đặt phòng</h2>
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

        <dl class="booking-details">
          <div>
            <dt>Mã đặt phòng</dt>
            <dd>{{ selectedBooking.code }}</dd>
          </div>
          <div>
            <dt>Tên khách hàng</dt>
            <dd>{{ selectedBooking.customerName }}</dd>
          </div>
          <div>
            <dt>Tên phòng</dt>
            <dd>{{ selectedBooking.roomName }}</dd>
          </div>
          <div>
            <dt>Ngày nhận phòng</dt>
            <dd>{{ formatDate(selectedBooking.checkIn) }}</dd>
          </div>
          <div>
            <dt>Ngày trả phòng</dt>
            <dd>{{ formatDate(selectedBooking.checkOut) }}</dd>
          </div>
          <div>
            <dt>Tổng tiền</dt>
            <dd>{{ formatCurrency(selectedBooking.total) }}</dd>
          </div>
          <div>
            <dt>Trạng thái</dt>
            <dd>
              <span
                class="status-badge"
                :class="`status-${selectedBooking.status.toLowerCase()}`"
              >
                {{ statusLabel(selectedBooking.status) }}
              </span>
            </dd>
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
        </footer>
      </section>
    </div>
  </section>
</template>

<script>
export default {
  name: "Bookings",
  data() {
    return {
      bookings: [
        {
          code: "DP-2026-001",
          customerName: "Nguyễn Thùy Linh",
          roomName: "Phòng nghỉ hướng biển",
          checkIn: "2026-11-18",
          checkOut: "2026-11-21",
          total: 5400000,
          status: "COMPLETED",
        },
        {
          code: "DP-2026-002",
          customerName: "Trần Minh Khoa",
          roomName: "Villa vườn thông",
          checkIn: "2026-12-18",
          checkOut: "2026-12-21",
          total: 9600000,
          status: "CONFIRMED",
        },
        {
          code: "DP-2026-003",
          customerName: "Lê Ngọc Anh",
          roomName: "Phòng nghỉ trung tâm",
          checkIn: "2026-12-04",
          checkOut: "2026-12-06",
          total: 1900000,
          status: "PENDING",
        },
        {
          code: "DP-2026-004",
          customerName: "Phạm Quốc Bảo",
          roomName: "Căn hộ gia đình",
          checkIn: "2026-10-10",
          checkOut: "2026-10-13",
          total: 7200000,
          status: "CANCELLED",
        },
      ],
      statusOptions: [
        { value: "ALL", label: "Tất cả trạng thái" },
        { value: "PENDING", label: "Chờ xác nhận" },
        { value: "CONFIRMED", label: "Đã xác nhận" },
        { value: "COMPLETED", label: "Đã hoàn thành" },
        { value: "CANCELLED", label: "Đã hủy" },
      ],
      searchQuery: "",
      statusFilter: "ALL",
      selectedBooking: null,
    };
  },
  computed: {
    filteredBookings() {
      const query = this.normalizeSearchText(this.searchQuery.trim());

      return this.bookings.filter((booking) => {
        const matchesSearch =
          !query ||
          [booking.code, booking.customerName].some((value) =>
            this.normalizeSearchText(value).includes(query)
          );
        const matchesStatus =
          this.statusFilter === "ALL" || booking.status === this.statusFilter;

        return matchesSearch && matchesStatus;
      });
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
    statusLabel(status) {
      const labels = {
        PENDING: "Chờ xác nhận",
        CONFIRMED: "Đã xác nhận",
        COMPLETED: "Đã hoàn thành",
        CANCELLED: "Đã hủy",
      };
      return labels[status] || "Không xác định";
    },
    formatDate(value) {
      return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(`${value}T00:00:00`));
    },
    formatCurrency(value) {
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
      }).format(value);
    },
    viewBooking(booking) {
      this.selectedBooking = { ...booking };
    },
    closeDetails() {
      this.selectedBooking = null;
    },
  },
};
</script>

<style scoped>
.bookings-page {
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

.bookings-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}

.search-field {
  display: block;
  flex: 1 1 260px;
  max-width: 440px;
  min-width: 0;
}

.search-field input,
.status-filter select {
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
.status-filter select:focus {
  border-color: #b38e44;
  box-shadow: 0 0 0 3px rgba(179, 142, 68, 0.13);
}

.search-field input::placeholder {
  color: #a3988c;
}

.status-filter {
  display: block;
  width: 210px;
  flex: 0 0 210px;
}

.result-count {
  margin: 0 0 0 auto;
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
  min-width: 1120px;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: 14px 15px;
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

.booking-code {
  color: #725624;
  font-weight: 700;
  white-space: nowrap;
}

.customer-name,
.room-name {
  min-width: 155px;
  color: #2b2520;
  font-weight: 600;
}

.booking-total {
  color: #725624;
  font-weight: 700;
  white-space: nowrap;
}

.status-badge {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.status-pending {
  color: #8b651e;
  background: #fbf2da;
}

.status-confirmed {
  color: #315d85;
  background: #eaf3fb;
}

.status-completed {
  color: #35654a;
  background: #eaf5ed;
}

.status-cancelled {
  color: #9c3935;
  background: #fbeceb;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  padding: 6px 10px;
  border: 1px solid #ded8ce;
  border-radius: 7px;
  color: #5c5248;
  background: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.button:hover {
  border-color: #bca77e;
  background: #f7f3ed;
}

.button:focus-visible,
.modal-close:focus-visible {
  outline: 3px solid rgba(179, 142, 68, 0.35);
  outline-offset: 2px;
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
  display: inline-grid;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 6px;
  color: #786d62;
  background: transparent;
  font: inherit;
  font-size: 25px;
  line-height: 1;
  cursor: pointer;
}

.modal-close:hover {
  color: #2b2520;
  background: #f5f1eb;
}

.booking-details {
  display: grid;
  gap: 0;
  margin: 0 0 22px;
}

.booking-details div {
  display: grid;
  grid-template-columns: minmax(130px, 0.8fr) minmax(0, 1.2fr);
  gap: 16px;
  padding: 13px 0;
  border-bottom: 1px solid #eee9e1;
}

.booking-details div:last-child {
  border-bottom: 0;
}

.booking-details dt {
  color: #786d62;
  font-size: 13px;
}

.booking-details dd {
  margin: 0;
  color: #2b2520;
  font-size: 14px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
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

@media (max-width: 900px) {
  .bookings-toolbar {
    flex-wrap: wrap;
  }

  .result-count {
    margin-left: 0;
  }
}

@media (max-width: 600px) {
  .page-header h1 {
    font-size: 25px;
  }

  .search-field,
  .status-filter {
    width: 100%;
    flex-basis: 100%;
  }

  .modal-panel {
    padding: 20px 16px;
  }

  .booking-details div {
    grid-template-columns: 1fr;
    gap: 5px;
  }
}
</style>

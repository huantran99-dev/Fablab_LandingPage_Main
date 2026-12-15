/**
 * Nhãn và màu của trạng thái đăng ký, dùng chung cho trang Đăng ký và Tổng quan.
 * Thứ tự khoá = thứ tự tab và thứ tự trong ô chọn — cũng là vòng đời của một lượt
 * đăng ký. Khớp `REGISTRATION_STATUSES` ở server/schema/registration.js.
 */
export const STATUS = {
  new: { label: 'Mới', color: 'brand' },
  contacted: { label: 'Đã liên hệ', color: 'warning' },
  enrolled: { label: 'Đã nhập học', color: 'success' },
  cancelled: { label: 'Đã huỷ', color: 'gray' },
}

export const STATUS_KEYS = Object.keys(STATUS)

/** Cùng trạng thái `enrolled`: với thành viên FabLab là đã kết nạp, với sự kiện là đã xác nhận. */
export function statusLabel(status, kind) {
  if (kind === 'member' && status === 'enrolled') return 'Đã kết nạp'
  if (kind === 'event' && status === 'enrolled') return 'Đã xác nhận'
  return STATUS[status]?.label ?? status
}

/** Ba loại đăng ký — khớp `REGISTRATION_KINDS` ở server/schema/registration.js. */
export const KIND = {
  course: { label: 'Khóa học', color: 'gray' },
  member: { label: 'Thành viên FabLab', color: 'info' },
  event: { label: 'Sự kiện', color: 'warning' },
}

/** Dòng phụ dưới tên trong danh sách: khóa học (hoặc "cần tư vấn") / "Thành viên FabLab" / tên sự kiện. */
export function registrationTopic(entry) {
  if (entry.kind === 'member') return KIND.member.label
  if (entry.kind === 'event') return entry.eventTitle ?? entry.eventId ?? KIND.event.label
  return entry.courseTitle ?? (entry.courseId ? entry.courseId : 'Cần tư vấn')
}

export const SOURCE_LABELS = {
  'course-modal': 'Popup khóa học',
  'final-cta': 'Khối kêu gọi cuối trang',
  nav: 'Nút trên thanh menu',
  'nav-drawer': 'Nút trong menu điện thoại',
  'seasonal-popup': 'Popup sự kiện mùa',
  events: 'Section Hoạt động',
  // Nút do admin tạo (API 23).
  hero: 'Nút ở Hero',
  popup: 'Nút trong popup tự tạo',
  // API 28.
  chat: 'Trợ lý ảo FabBot',
}

/** 0912345678 → 0912 345 678 (dễ đọc khi gọi điện). */
export function formatPhone(phone) {
  const digits = String(phone ?? '')
  if (digits.length === 10) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  if (digits.length === 11) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  return digits
}

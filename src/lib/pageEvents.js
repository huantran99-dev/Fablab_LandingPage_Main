/**
 * Mở popup của một section từ BÊN NGOÀI section đó (trợ lý ảo: "Xem khóa học", "Xem khu vực").
 *
 * Courses / Facilities vẫn tự giữ `openId` của mình — chỉ lắng nghe thêm một sự kiện trên
 * `window`. Không nâng state lên App: hai section đó đã có luật "giữ id, đổi ngôn ngữ thì
 * popup dịch theo" và thứ tự mount dialog riêng; nâng lên là phải sửa cả hai.
 */
const COURSE = 'fablab:open-course'
const FACILITY = 'fablab:open-facility'

const emit = (name, id) => window.dispatchEvent(new CustomEvent(name, { detail: { id } }))

export const openCourseOnPage = (id) => emit(COURSE, id)
export const openFacilityOnPage = (id) => emit(FACILITY, id)

/** Đăng ký nghe; trả hàm huỷ (dùng trong `useEffect`). */
function listen(name, handler) {
  const onEvent = (event) => {
    if (typeof event.detail?.id === 'string') handler(event.detail.id)
  }
  window.addEventListener(name, onEvent)
  return () => window.removeEventListener(name, onEvent)
}

export const onOpenCourse = (handler) => listen(COURSE, handler)
export const onOpenFacility = (handler) => listen(FACILITY, handler)

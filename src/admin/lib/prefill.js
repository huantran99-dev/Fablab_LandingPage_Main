/**
 * Bản điền sẵn cho form "Thêm mục" của một danh sách, đặt từ một trang KHÁC rồi chuyển sang
 * trang soạn section. Dùng cho nút "Thêm vào FAQ" ở trang Câu hỏi trợ lý ảo.
 *
 * Sống trong bộ nhớ của tab (dashboard là SPA theo hash, chuyển trang không tải lại module).
 * ItemList chỉ ĐỌC lúc dựng (`peekPrefill` — initializer của useState có thể chạy hai lần ở
 * StrictMode) và XOÁ khi form đóng (`clearPrefill`).
 *
 * `key`: `prefillKey` của danh sách trong descriptor. `values`: `{ vi: {…}, en: {…} }` — chữ
 * dịch theo từng ngôn ngữ.
 */
let pending = null

export function setPrefill(key, values) {
  pending = { key, values }
}

export function peekPrefill(key) {
  return pending?.key === key ? pending.values : null
}

export function clearPrefill(key) {
  if (pending?.key === key) pending = null
}

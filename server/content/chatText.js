/**
 * Chữ của nhật ký trợ lý ảo (API 28): che dữ liệu cá nhân và chuẩn hoá để gom câu hỏi.
 * Dùng ở `POST /api/chat/log` (public.write.js) và trang quản trị (chat.admin.js).
 */

/**
 * Che số điện thoại / email TRƯỚC khi ghi — client đã che (src/lib/chatbot/log.js), đây là lớp
 * chịu lực: client cũ hay request tự dựng không được để lọt. CHÉP từ log.js, sửa thì sửa cả hai.
 */
export const MASK = '[***]'
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/g
// Tám chữ số trở lên, cho phép cách bằng dấu cách / chấm / gạch: số điện thoại VN, số CCCD.
const LONG_NUMBER = /\+?\d(?:[\s.-]?\d){7,}/g

export const maskPersonal = (text) => text.replace(EMAIL, MASK).replace(LONG_NUMBER, MASK)

/** Gom "câu hỏi hay gặp": chữ thường, bỏ dấu, bỏ dấu câu và phần đã che, gộp khoảng trắng. */
export const foldQuestion = (text) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\[\*\*\*\]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

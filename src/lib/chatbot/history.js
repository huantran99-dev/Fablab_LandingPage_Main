/**
 * Cuộc trò chuyện của tab hiện tại — ở `sessionStorage`, KHÔNG ở `localStorage`: khách có thể
 * gõ thông tin cá nhân vào ô chat, nên đóng tab là mất. Mọi truy cập bọc try/catch (chế độ
 * riêng tư ném lỗi) và luôn có đường lui là cuộc trò chuyện trống.
 *
 * Chỉ lưu CÂU HỎI, không lưu câu trả lời: tin của bot được tính lại lúc vẽ từ câu hỏi, nên đổi
 * ngôn ngữ hay admin sửa nội dung thì câu trả lời cũ dịch / cập nhật theo.
 *
 * Tin: `{ id, role: 'user' | 'bot', q }`. Tin chào đầu là `{ id: 'greeting', role: 'bot' }`
 * (không có `q`).
 */
const KEY = 'fablab-chat'
const LIMIT = 40
const MAX_QUESTION = 300

export const GREETING = { id: 'greeting', role: 'bot' }

const valid = (message) =>
  message &&
  typeof message.id === 'string' &&
  (message.role === 'user' || message.role === 'bot') &&
  (message.q === undefined || (typeof message.q === 'string' && message.q.length <= MAX_QUESTION))

export function loadMessages() {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(valid)) return parsed
  } catch {
    /* hỏng hoặc bị chặn — bắt đầu lại */
  }
  return [GREETING]
}

export function saveMessages(messages) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-LIMIT)))
  } catch {
    /* không lưu được thì thôi — cuộc trò chuyện vẫn chạy trong bộ nhớ */
  }
}

export function clearMessages() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* như trên */
  }
}

let counter = 0
export const messageId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`

export { MAX_QUESTION }

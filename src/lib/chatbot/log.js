/**
 * Nhật ký câu hỏi của trợ lý ảo — để admin biết khách hỏi gì mà FabBot chưa trả lời được
 * (dashboard "Câu hỏi trợ lý"). Cùng tinh thần với lib/track.js:
 *
 * - DNT / GPC bật thì không gửi gì.
 * - Không cookie, không localStorage. `session` là id NGẪU NHIÊN theo tab (sessionStorage),
 *   chỉ để gom các câu của cùng một cuộc trò chuyện — không phải IP, không sống qua tab khác.
 * - Che số điện thoại và email TRƯỚC khi gửi (máy chủ che lại lần nữa — lớp chịu lực ở đó).
 * - Mọi lỗi nuốt im lặng: ghi nhật ký hỏng không bao giờ được làm hỏng cuộc trò chuyện.
 */
import { optedOut } from '../track'

const ENDPOINT = '/api/chat/log'
const SESSION_KEY = 'fablab-chat-session'
export const MASK = '[***]'

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/g
// Tám chữ số trở lên, cho phép cách bằng dấu cách / chấm / gạch: số điện thoại VN, số CCCD.
const LONG_NUMBER = /\+?\d(?:[\s.-]?\d){7,}/g

export function maskPersonal(text) {
  return String(text ?? '')
    .replace(EMAIL, MASK)
    .replace(LONG_NUMBER, MASK)
}

function sessionId() {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY)
    if (stored && /^[a-f0-9]{16}$/.test(stored)) return stored
    const bytes = new Uint8Array(8)
    crypto.getRandomValues(bytes)
    const id = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
    sessionStorage.setItem(SESSION_KEY, id)
    return id
  } catch {
    return null
  }
}

/** `result`: câu trả lời từ answer.js (lấy `matched` + `answered`). */
export function logQuestion(question, lang, result) {
  if (optedOut()) return
  const session = sessionId()
  if (!session) return
  const body = JSON.stringify({
    s: session,
    l: lang,
    q: maskPersonal(question).slice(0, 300),
    k: result?.matched?.kind ?? null,
    i: result?.matched?.id ?? null,
    a: Boolean(result?.answered),
  })
  try {
    // Chuỗi → `text/plain` (xem lib/track.js: Blob JSON từng làm Chromium ném lỗi).
    if (navigator.sendBeacon?.(ENDPOINT, body)) return
  } catch {
    // rơi xuống fetch
  }
  try {
    fetch(ENDPOINT, { method: 'POST', body, keepalive: true, credentials: 'omit', headers: { 'content-type': 'text/plain' } }).catch(() => {})
  } catch {
    // bỏ qua
  }
}

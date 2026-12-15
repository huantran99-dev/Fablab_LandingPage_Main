/**
 * Lớp gọi API của dashboard.
 *
 * CSRF token đi kèm mọi request không phải GET. Token đến từ `/api/auth/session`
 * (hoặc từ lượt đăng nhập) và được giữ trong module này — không cất vào
 * `localStorage`: nó gắn với phiên hiện tại, cất lâu dài chỉ tạo thêm chỗ để lệch.
 *
 * Hết phiên giữa chừng (401 trên route quản trị) thì báo lên một chỗ duy nhất để
 * App đưa về trang đăng nhập, thay vì mỗi trang tự hiện một lỗi khó hiểu.
 */

let csrfToken = null
let unauthorizedHandler = null

export function setCsrfToken(token) {
  csrfToken = token ?? null
}

export function onUnauthorized(handler) {
  unauthorizedHandler = handler
}

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error ?? `HTTP ${status}`)
    this.status = status
    this.body = body ?? {}
  }
}

/**
 * Trang chặn của WAF trường (Check Point CloudGuard / open-appsec): HTML mã 403 kèm
 * "Incident Id". Nhận ra nó để báo đúng nguyên nhân và đưa mã sự cố cho admin gửi IT —
 * không có mã đó thì IT không tra được request nào bị chặn.
 */
function wafBlock(text) {
  if (!/web application protection|Incident Id/i.test(text)) return null
  const incident = text.match(/Incident Id:\s*([0-9a-f-]{8,})/i)?.[1] ?? null
  return { error: 'waf', incident }
}

async function request(path, { method = 'GET', body, raw, headers: extra = {} } = {}) {
  const headers = { ...extra }
  if (body !== undefined) headers['content-type'] = 'application/json'
  if (method !== 'GET' && csrfToken) headers['x-csrf-token'] = csrfToken

  const response = await fetch(path, {
    method,
    headers,
    // Cookie phiên là `HttpOnly`, nên phải nói rõ là gửi kèm cookie.
    credentials: 'same-origin',
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  })

  const text = await response.text()
  let parsed = null
  if (text) {
    try {
      parsed = JSON.parse(text)
    } catch {
      // Proxy hay máy chủ chết có thể trả HTML; đừng để lỗi phân tích che mất mã HTTP.
      parsed = wafBlock(text) ?? { error: `May chu tra ve noi dung khong phai JSON (HTTP ${response.status})` }
    }
  }

  if (!response.ok) {
    if (response.status === 401 && path.startsWith('/api/admin/')) unauthorizedHandler?.()
    throw new ApiError(response.status, parsed)
  }
  return parsed
}

export const api = {
  health: () => request('/api/health'),
  session: () => request('/api/auth/session'),
  login: (username, password) => request('/api/auth/login', { method: 'POST', body: { username, password } }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  changePassword: (current, next) => request('/api/auth/password', { method: 'POST', body: { current, next } }),

  meta: () => request('/api/admin/meta'),

  readSection: (section) => request(`/api/admin/content/${section}`),
  writeSection: (section, payload) => request(`/api/admin/content/${section}`, { method: 'PUT', body: payload }),
  history: (section) => request(`/api/admin/history/${section}`),
  restore: (id) => request(`/api/admin/history/${id}/restore`, { method: 'POST' }),

  media: () => request('/api/admin/media'),
  uploadMedia: (file) =>
    request('/api/admin/media', {
      method: 'POST',
      raw: file,
      headers: {
        'content-type': file.type || 'application/octet-stream',
        'x-filename': encodeURIComponent(file.name),
      },
    }),
  updateMedia: (id, sourceNote) => request(`/api/admin/media/${id}`, { method: 'PATCH', body: { sourceNote } }),
  deleteMedia: (id) => request(`/api/admin/media/${id}`, { method: 'DELETE' }),

  courseDetail: (id) => request(`/api/admin/course-details/${encodeURIComponent(id)}`),
  saveCourseDetail: (id, body) =>
    request(`/api/admin/course-details/${encodeURIComponent(id)}`, { method: 'PUT', body }),

  registrations: (params) => request(`/api/admin/registrations?${query(params)}`),
  registration: (id) => request(`/api/admin/registrations/${id}`),
  updateRegistration: (id, body) => request(`/api/admin/registrations/${id}`, { method: 'PATCH', body }),
  deleteRegistration: (id) => request(`/api/admin/registrations/${id}`, { method: 'DELETE' }),
  // Bài gửi form tự tạo (API 23).
  formSubmissions: (params) => request(`/api/admin/form-submissions?${query(params)}`),
  formSubmission: (id) => request(`/api/admin/form-submissions/${id}`),
  updateFormSubmission: (id, body) => request(`/api/admin/form-submissions/${id}`, { method: 'PATCH', body }),
  deleteFormSubmission: (id) => request(`/api/admin/form-submissions/${id}`, { method: 'DELETE' }),

  stats: (range) => request(`/api/admin/stats?range=${encodeURIComponent(range)}`),

  // Nhật ký câu hỏi của trợ lý ảo (API 28).
  chatLogs: (params) => request(`/api/admin/chat-logs?${query(params)}`),
  chatSummary: (days) => request(`/api/admin/chat-logs/summary?days=${encodeURIComponent(days)}`),
  deleteChatLog: (id) => request(`/api/admin/chat-logs/${id}`, { method: 'DELETE' }),
  deleteAllChatLogs: () => request('/api/admin/chat-logs', { method: 'DELETE' }),
}

/** Tham số → query string, bỏ các giá trị rỗng. */
function query(params = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  return search.toString()
}

/**
 * URL tải CSV với đúng bộ lọc đang xem. Là một link thường chứ không qua `request()`:
 * `request()` phân tích JSON, còn đây là file để trình duyệt tự lưu. Cookie phiên đi
 * kèm vì cùng gốc; GET nên không cần CSRF.
 */
export function registrationsExportUrl(params) {
  const { page: _page, pageSize: _pageSize, ...filters } = params ?? {}
  return `/api/admin/registrations/export?${query(filters)}`
}

/** URL tải CSV bài gửi form, theo bộ lọc đang xem (chọn một form thì mỗi ô là một cột). */
export function formSubmissionsExportUrl(params) {
  const { page: _page, pageSize: _pageSize, ...filters } = params ?? {}
  return `/api/admin/form-submissions/export?${query(filters)}`
}

/** URL tải CSV câu hỏi trợ lý ảo, theo bộ lọc đang xem. */
export function chatLogsExportUrl(params) {
  const { page: _page, pageSize: _pageSize, ...filters } = params ?? {}
  return `/api/admin/chat-logs/export?${query(filters)}`
}

/** Gom lỗi của một lượt lưu thành một câu đọc được, cho toast. */
export function describeError(error) {
  if (!(error instanceof ApiError)) return error?.message ?? 'Lỗi không xác định'
  if (error.body?.error === 'waf') {
    const code = error.body.incident ? ` Mã sự cố: ${error.body.incident}.` : ''
    return `Tường lửa (WAF) của trường đã chặn lượt này, chưa có gì được lưu.${code} Thử lại; nếu vẫn bị chặn, gửi mã sự cố cho phòng IT để họ bỏ chặn.`
  }
  if (error.status === 409) return 'Nội dung đã bị sửa ở nơi khác (tab khác?). Tải lại để lấy bản mới.'
  if (error.status === 413) return 'File quá lớn (ảnh tối đa 15 MB, video tối đa 40 MB).'
  // Hai câu trả lời đặc trưng của máy chủ bản cũ: route chưa tồn tại, và section chưa
  // có schema (bản đầu chỉ mở "Cảm nhận"). Vite tự nạp mã dashboard mới nhưng
  // `npm run server` thì không, nên đây là tình huống có thật chứ không phải phòng xa.
  if (error.body?.error === 'khong co route nay') {
    return 'Máy chủ không có chức năng này — có thể đang chạy bản cũ. Tắt `npm run server` rồi chạy lại.'
  }
  if (error.body?.error === 'section nay chua mo cho sua') {
    return 'Máy chủ đang chạy bản cũ (chỉ cho sửa Cảm nhận). Tắt `npm run server` rồi chạy lại.'
  }
  if (error.status === 0 || error.status >= 500) return 'Máy chủ gặp lỗi. Thử lại sau.'
  return error.message
}

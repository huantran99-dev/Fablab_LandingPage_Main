/**
 * Chuẩn hoá chữ cho bộ tra cứu của trợ lý ảo (FabBot).
 *
 * - Bỏ dấu (NFD rồi xoá dấu kết hợp, `đ` → `d`) và về chữ thường: khách gõ "khoa hoc" hay
 *   "khóa học" đều khớp như nhau.
 * - Chữ trên trang đã qua `tieLastWords` (contentStore) nên hai chữ cuối nối bằng U+00A0;
 *   tách từ theo mọi ký tự không phải chữ / số nên U+00A0 cũng là khoảng trắng.
 * - Tiếng Việt là từ ghép ("máy in", "khóa học"): ngoài từng âm tiết, sinh thêm BIGRAM hai
 *   âm tiết liền nhau. Bigram khớp được thì điểm cao hơn hẳn — "máy in 3d" không còn khớp
 *   ngang với mọi câu có chữ "máy".
 * - Chữ tiếng Anh: bỏ `s` số nhiều ("courses" → "course"). Âm tiết tiếng Việt không bao giờ
 *   tận cùng bằng `s`, nên phép này không làm hỏng chữ Việt.
 */

const COMBINING = /[̀-ͯ]/g

export function fold(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(COMBINING, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
}

/** Từ có nghĩa ngữ pháp, không mang nội dung. Đã bỏ dấu. KHÔNG có "ai" (AI), "in" (máy in), "may" (máy). */
export const STOPWORDS = new Set([
  // tiếng Việt
  'la', 'va', 'cua', 'co', 'khong', 'ko', 'k', 'cho', 'voi', 'nhung', 'cac', 'mot', 'nhu', 'thi', 'de', 'duoc', 'dc',
  'o', 'tai', 'trong', 'tu', 'nao', 'gi', 'j', 'the', 'a', 'ah', 'oi', 'minh', 'toi', 'ban', 'em', 'anh', 'chi', 'xin',
  'hoi', 'muon', 'can', 'biet', 've', 'nay', 'do', 'kia', 'nhe', 'nha', 'vay', 'sao', 'lam', 'ra', 'vao', 'nhieu',
  'hay', 'hoac', 'nen', 'se', 'da', 'dang', 'con', 'roi', 'thoi', 'nhi', 'ha', 'khi', 'neu', 'vi', 'ma', 'cung', 'day',
  'dau', 'bao', 'chu', 'giup', 'xem', 'hien', 'nhat', 'cai', 'nguoi', 'oi', 'vang', 'u', 'uh', 'ok',
  // tiếng Anh
  'the', 'an', 'is', 'are', 'am', 'was', 'were', 'be', 'of', 'to', 'for', 'and', 'or', 'what', 'which', 'who', 'how',
  'do', 'doe', 'did', 'i', 'you', 'me', 'my', 'we', 'our', 'your', 'about', 'can', 'could', 'there', 'any', 'with',
  'on', 'at', 'it', 'this', 'that', 'these', 'those', 'please', 'tell', 'want', 'know', 'have', 'ha', 'get', 'some',
  'give', 'show', 'find', 'would', 'like', 'should', 'where', 'when', 'why', 'much', 'many', 'offer', 'does',
  // tên riêng xuất hiện ở gần như mọi tài liệu — không giúp phân biệt gì
  'eiu', 'fablab',
])

/** Bỏ `s` số nhiều của chữ tiếng Anh (xem đầu file). */
const stem = (word) => (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word)

/** Các từ (đã bỏ dấu, đã bỏ `s` số nhiều), giữ cả stopword — dùng để dò ý định và bigram. */
export function words(value) {
  return fold(value)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stem)
}

/**
 * Thuật ngữ để chấm điểm: âm tiết không phải stopword + bigram của hai âm tiết liền nhau
 * (bỏ bigram mà cả hai đều là stopword). Có thể trùng — bộ chấm tự đếm tần suất.
 */
export function terms(value) {
  const list = words(value)
  const out = []
  for (let index = 0; index < list.length; index += 1) {
    const word = list[index]
    if (!STOPWORDS.has(word)) out.push(word)
    const next = list[index + 1]
    if (next && !(STOPWORDS.has(word) && STOPWORDS.has(next))) out.push(`${word} ${next}`)
  }
  return out
}

/**
 * Từ CÓ DẤU (giữ nguyên dấu, chữ thường) → dạng bỏ dấu. Chỉ những từ có dấu thật — "khoa" thì
 * không có mặt. Bộ chấm dùng để phân biệt "mở" với "mô", "gió" với "giờ": khách gõ có dấu thì
 * chữ phải khớp CẢ dấu mới được tính đủ.
 */
export function accented(value) {
  const map = new Map()
  for (const word of String(value ?? '').normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
    if (!word) continue
    // Chỉ chữ có dấu THẬT. So sau khi bỏ dấu, trước khi bỏ `s` — "courses" không phải chữ có dấu.
    const folded = fold(word)
    if (folded !== word) map.set(stem(folded), word)
  }
  return map
}

/** Chuỗi đã bỏ dấu, các từ cách nhau đúng một dấu cách, có dấu cách hai đầu — để dò cụm từ. */
export function phrase(value) {
  const list = words(value)
  return list.length ? ` ${list.join(' ')} ` : ' '
}

/** Câu chứa cụm từ (đã chuẩn hoá) này không — so theo ranh giới từ. */
export const hasPhrase = (haystack, needle) => {
  const target = phrase(needle)
  return target.trim() !== '' && haystack.includes(target)
}

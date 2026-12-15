/**
 * Chấm điểm tài liệu theo câu hỏi — BM25 rút gọn trên các trường có trọng số (buildIndex.js).
 *
 * Ngoài điểm, mỗi kết quả mang `coverage`: tỉ lệ ÂM TIẾT nội dung của câu hỏi có mặt trong
 * tài liệu. Điểm cao mà độ phủ thấp nghĩa là trúng một chữ hiếm nhưng lạc đề — answer.js dùng
 * cả hai để quyết định có tin kết quả hay không.
 */
import { accented, phrase, terms } from './normalize'

const K1 = 1.2
const B = 0.6
/** Bigram ("may in", "khoa hoc") khớp được thì đáng tin hơn một âm tiết lẻ. */
const BIGRAM_BOOST = 1.6
/** Câu hỏi chứa trọn tên của tài liệu (vd. "lập trình drone") — gần như chắc chắn đúng mục. */
const TITLE_BONUS = 6
/**
 * Khách gõ CÓ dấu mà tài liệu chỉ khớp sau khi bỏ dấu ("mở" ↔ "mô", "giờ" ↔ "gió"): vẫn tính
 * chút điểm (có thể khách gõ sai dấu) nhưng không tính vào độ phủ.
 */
const ACCENT_MISMATCH = 0.25

/**
 * `ignore`: thuật ngữ không tính (từ chỉ ý định như "khóa học", "thiết bị" — chúng có mặt ở
 * mọi tài liệu cùng loại nên chỉ làm nhiễu). `kinds`: chỉ xét các loại này.
 */
export function search(index, query, { ignore = new Set(), kinds = null, limit = 6, fields = null } = {}) {
  const queryTerms = [...new Set(terms(query))].filter((term) => !ignore.has(term))
  const unigrams = queryTerms.filter((term) => !term.includes(' '))
  if (unigrams.length === 0) return { results: [], terms: queryTerms, unigrams }

  const total = index.docs.length
  const idf = (term) => {
    const df = index.df.get(term) ?? 0
    return Math.log(1 + (total - df + 0.5) / (df + 0.5))
  }
  const asked = phrase(query)
  const typed = accented(query)
  /** Chữ có dấu khách gõ có mặt ĐÚNG dấu trong tài liệu không (chữ không dấu: luôn đúng). */
  const accentOk = (doc, term) => term.split(' ').every((word) => !typed.has(word) || doc.accents.has(typed.get(word)))

  const results = []
  for (const doc of index.docs) {
    if (kinds && !kinds.has(doc.kind)) continue
    let score = 0
    let matched = 0
    for (const term of queryTerms) {
      let weight = 0
      for (const [name, map] of Object.entries(doc.fields)) {
        if (fields && !fields.includes(name)) continue
        const count = map.get(term)
        if (count) weight += index.weights[name] * (name === 'body' ? Math.min(count, 3) : count)
      }
      if (weight === 0) continue
      const exact = accentOk(doc, term)
      if (!exact) weight *= ACCENT_MISMATCH
      else if (!term.includes(' ')) matched += 1
      const norm = K1 * (1 - B + (B * doc.length) / index.avgLength)
      score += idf(term) * ((weight * (K1 + 1)) / (weight + norm)) * (term.includes(' ') ? BIGRAM_BOOST : 1)
    }
    if (score === 0) continue

    // Tên tài liệu (từng bản ngôn ngữ, cách nhau bằng dòng mới) nằm trọn trong câu hỏi.
    const titleHit = doc.titleText
      .split('\n')
      .map((title) => phrase(title))
      .some((title) => title.trim().split(' ').length >= 1 && title.trim().length >= 3 && asked.includes(title))
    if (titleHit) score += TITLE_BONUS

    results.push({ doc, score, matched, total: unigrams.length, coverage: matched / unigrams.length, titleHit })
  }

  results.sort((a, b) => b.score - a.score || b.coverage - a.coverage)
  return { results: results.slice(0, limit), terms: queryTerms, unigrams }
}

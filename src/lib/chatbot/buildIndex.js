/**
 * Dựng chỉ mục tra cứu của trợ lý ảo từ nội dung trang.
 *
 * Mỗi tài liệu là MỘT thực thể (một khóa học, một khu vực, một máy…), chữ gộp từ CẢ HAI bản
 * VI và EN theo `id` (id không bao giờ dịch). Nhờ vậy khách gõ tiếng Anh trên trang tiếng Việt
 * vẫn tìm ra, và chỉ mục không phụ thuộc ngôn ngữ đang xem: kết quả chỉ mang `kind` + `id`,
 * phần hiển thị tra lại trong từ điển của ngôn ngữ hiện tại (answer.js).
 *
 * Khối admin đang tắt (`hidden: true`) không vào chỉ mục — trợ lý không được dẫn khách tới một
 * thứ không có trên trang. Mọi tra cứu đều có đường lui: thiếu nhãn, thiếu chi tiết thì bỏ qua.
 */
import { isHidden } from '../pageSections'
import { accented, terms } from './normalize'

/** Trọng số theo trường. Tiêu đề và từ khoá nặng gấp ba nội dung. */
const WEIGHTS = { title: 3, keywords: 3, body: 1 }

const join = (...parts) => parts.flat(Infinity).filter((part) => typeof part === 'string' && part.trim()).join(' \n ')

/** Chữ của một mục chi tiết khóa học (giới thiệu, nội dung, kiến thức…), mọi hình dạng. */
function detailText(detail) {
  if (!detail || typeof detail !== 'object') return ''
  return join(Object.values(detail).map((value) => (Array.isArray(value) ? value.map((row) => (typeof row === 'string' ? row : join(Object.values(row ?? {})))) : value)))
}

const labelOf = (list, id) => list?.find?.((entry) => entry.id === id)?.label ?? list?.find?.((entry) => entry.id === id)?.title

/** Tài liệu thô của MỘT ngôn ngữ: `{ key, kind, id, title, keywords, body }`. */
function rawDocs(dict) {
  const docs = []
  const add = (kind, id, title, keywords, body) => {
    if (!id) return
    docs.push({ key: `${kind}:${id}`, kind, id, title: join(title), keywords: join(keywords), body: join(body) })
  }

  for (const entry of dict.chatbot?.faq ?? []) add('faq', entry.id, entry.question, entry.keywords, entry.answer)

  if (dict.courses && !isHidden(dict, 'courses')) {
    const courses = dict.courses
    for (const item of courses.items ?? []) {
      const group = courses.groups?.find((entry) => entry.id === item.group)
      add(
        'course',
        item.id,
        item.title,
        [labelOf(courses.stages, item.stage), labelOf(courses.topics, item.topic), courses.levels?.[item.level], group?.title],
        [item.description, item.duration, item.age, detailText(courses.details?.[item.id])],
      )
    }
  }

  if (dict.facilities && !isHidden(dict, 'facilities')) {
    const machines = dict.equipment?.items ?? []
    for (const item of dict.facilities.items ?? []) {
      const group = dict.facilities.groups?.find((entry) => entry.id === item.group)
      const inArea = machines.filter((machine) => machine.facility === item.id)
      add(
        'area',
        item.id,
        item.title,
        [group?.title, inArea.map((machine) => [machine.name, machine.type])],
        [item.description, group?.description],
      )
    }
    for (const machine of machines) {
      const area = dict.facilities.items?.find((entry) => entry.id === machine.facility)
      if (!area) continue
      add(
        'equipment',
        machine.id,
        machine.name,
        [machine.type, area.title],
        (machine.specs ?? []).map((spec) => [spec.label, spec.detail]),
      )
    }
  }

  if (dict.activities && !isHidden(dict, 'activities')) {
    const activities = dict.activities
    for (const item of activities.items ?? []) {
      const group = activities.groups?.find((entry) => entry.kinds?.includes(item.kind))
      add(
        'activity',
        item.id,
        item.title,
        [activities.kinds?.[item.kind], group?.title, item.date],
        [item.description, item.details, item.time, item.venue, item.fee],
      )
    }
  }

  if (dict.projects && !isHidden(dict, 'projects')) {
    for (const item of dict.projects.items ?? []) {
      add('project', item.id, item.title, [dict.projects.statuses?.[item.status], dict.projects.eyebrow], item.description)
    }
  }

  if (dict.team && !isHidden(dict, 'team')) {
    for (const member of dict.team.members ?? []) {
      add('member', member.id, member.name, [member.role, dict.team.eyebrow], member.education)
    }
  }

  if (dict.partners && !isHidden(dict, 'partners')) {
    for (const item of dict.partners.items ?? []) add('partner', item.id, item.name, dict.partners.eyebrow, [])
  }

  if (dict.pillars && !isHidden(dict, 'pillars')) {
    const pillars = dict.pillars
    add('about', 'about', [pillars.title, pillars.eyebrow], [pillars.missionTitle, pillars.vision?.title], [
      pillars.description,
      pillars.vision?.body,
      dict.hero?.description,
    ])
    for (const item of pillars.items ?? []) add('pillar', item.id, item.title, pillars.missionTitle, item.description)
    for (const item of pillars.values ?? []) add('value', item.id, item.title, pillars.valuesTitle, item.description)
  }

  if (dict.stats && !isHidden(dict, 'stats')) {
    for (const item of dict.stats.items ?? []) add('stat', item.id, item.label, [], [])
  }

  return docs
}

/** Đếm tần suất thuật ngữ của một chuỗi. */
function counts(text) {
  const map = new Map()
  for (const term of terms(text)) map.set(term, (map.get(term) ?? 0) + 1)
  return map
}

/**
 * Chỉ mục gộp hai ngôn ngữ. `vi` / `en` là hai từ điển đã nạp (contentStore). Trả về
 * `{ docs, df, avgLength }` — `docs[i].fields` là bảng tần suất theo trường.
 */
function build(vi, en) {
  const merged = new Map()
  for (const dict of [vi, en]) {
    if (!dict) continue
    for (const doc of rawDocs(dict)) {
      const current = merged.get(doc.key)
      if (!current) merged.set(doc.key, { ...doc })
      else {
        current.title = join(current.title, doc.title)
        current.keywords = join(current.keywords, doc.keywords)
        current.body = join(current.body, doc.body)
      }
    }
  }

  const docs = []
  const df = new Map()
  let totalLength = 0
  for (const doc of merged.values()) {
    const fields = { title: counts(doc.title), keywords: counts(doc.keywords), body: counts(doc.body) }
    let length = 0
    const seen = new Set()
    for (const [name, map] of Object.entries(fields)) {
      for (const [term, count] of map) {
        length += count * WEIGHTS[name]
        seen.add(term)
      }
    }
    for (const term of seen) df.set(term, (df.get(term) ?? 0) + 1)
    totalLength += length
    // Mọi dạng có dấu của tài liệu (xem `accented` ở normalize.js).
    const accents = new Set(accented(join(doc.title, doc.keywords, doc.body)).values())
    docs.push({ key: doc.key, kind: doc.kind, id: doc.id, titleText: doc.title, fields, length, accents })
  }
  return { docs, df, avgLength: docs.length ? totalLength / docs.length : 1, weights: WEIGHTS }
}

/*
 * Đệm theo cặp từ điển: contentStore giữ tham chiếu ổn định khi nội dung không đổi, và thay
 * cả hai khi có bản mới — nên WeakMap theo `vi` rồi so `en` là đủ.
 */
const cache = new WeakMap()

export function getIndex(vi, en) {
  const hit = cache.get(vi)
  if (hit && hit.en === en) return hit.index
  const index = build(vi, en)
  cache.set(vi, { en, index })
  return index
}

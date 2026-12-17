/**
 * Câu trả lời của FabBot cho một câu hỏi — thuần dữ liệu, không JSX, không AI.
 *
 * Thứ tự quyết định (dừng ở bước đầu tiên có kết quả):
 *
 *   1. Chỉ chào / cảm ơn                       → câu chào / cảm ơn.
 *   2. FAQ do admin soạn khớp CHẮC             → câu trả lời của FAQ (admin luôn thắng).
 *   3. Hỏi liên hệ                             → địa chỉ, điện thoại, email + nút gọi / mạng xã hội.
 *   4. Có cấp học (tiểu học, THCS…)            → khóa học của cấp đó (lọc thêm theo chữ còn lại).
 *   5. Hỏi đăng ký                             → thẻ khóa / sự kiện khớp, hoặc nút đăng ký chung.
 *   6. Hỏi giám đốc                            → thẻ người phụ trách.
 *   7. Thực thể khớp CHẮC (tên khóa, tên máy…) → thẻ kết quả.
 *   8. Ý định chung (khóa học, sự kiện, thiết bị, đội ngũ, dự án, đối tác, giới thiệu) → danh sách.
 *   9. Thực thể / FAQ khớp vừa phải            → thẻ kết quả.
 *  10. Không gì cả                             → xin lỗi + hotline + gợi ý.
 *
 * Kết quả mang `kind` + `id` rồi tra lại trong từ điển của NGÔN NGỮ ĐANG XEM (`t`), nên cùng
 * một câu hỏi vẽ lại được bằng ngôn ngữ khác, và nội dung sửa trên dashboard hiện ngay.
 *
 * Hình dạng trả về:
 *   { text, lines[], cards[], actions[], more, mood, answered, matched: { kind, id } | null }
 *   card   = { key, kind, title, subtitle?, text?, badge?, image?, round?, facts[], actions[] }
 *   action = { type: 'course' | 'area' | 'register' | 'event' | 'form' | 'link', label, id?, courseId?,
 *              registerKind?, formId?, eventId?, href?, primary? }
 */
import { eventRegister } from '../activities'
import { isHidden } from '../pageSections'
import { getIndex } from './buildIndex'
import { GENERIC, STAGE_ALIASES, detectIntents, isSmallTalk } from './intents'
import { phrase, terms } from './normalize'
import { search } from './score'

/** Ngưỡng tin kết quả. Đo bằng bộ câu hỏi thử (CLAUDE.md, mục Trợ lý ảo) — đổi thì đo lại. */
const STRONG = { score: 4, coverage: 0.6 }
const WEAK = { score: 2.5, coverage: 0.5 }
const FAQ_STRONG = { score: 5, coverage: 0.7 }
const FAQ_WEAK = { score: 3, coverage: 0.5 }

const ENTITY_KINDS = new Set(['course', 'area', 'equipment', 'activity', 'project', 'member', 'partner', 'about', 'pillar', 'value', 'stat'])
const FAQ_KINDS = new Set(['faq'])

const LIST_LIMIT = 4

export const fill = (template, values) => String(template ?? '').replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match)

/** Cắt mô tả dài ở ranh giới từ. */
export function clip(value, max = 150) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim()
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return `${cut.slice(0, space > max * 0.6 ? space : max).replace(/[\s,.;:–-]+$/, '')}…`
}

/** "Hotline: 0945 728 800 | 0274 222 1191" → ['0945 728 800', '0274 222 1191']. */
export function phoneNumbers(value) {
  return String(value ?? '')
    .split('|')
    .map((segment) => segment.match(/\+?\d[\d\s.]{6,}\d/)?.[0]?.trim())
    .filter(Boolean)
}
export const telHref = (number) => `tel:${number.replace(/[^\d+]/g, '')}`

const isStrong = (result, bar = STRONG) => result.titleHit || (result.coverage >= bar.coverage && result.score >= bar.score)
/** Vừa phải: hai chữ trở lên thì phải khớp ít nhất hai — "giờ mở cửa" không được trúng khóa có chữ "gió". */
const isWeak = (result, bar = WEAK) =>
  result.coverage >= bar.coverage && result.score >= bar.score && (result.total === 1 || result.matched >= 2 || result.titleHit)

/** Loại thực thể "hợp" với từng ý định: hỏi "khóa học drone" thì khóa Drone đứng trước giải Drone Soccer. */
const AFFINITY = {
  courses: ['course'],
  equipment: ['area', 'equipment'],
  events: ['activity'],
  competitions: ['activity'],
  team: ['member'],
  lead: ['member'],
  projects: ['project'],
  partners: ['partner'],
  about: ['about', 'pillar', 'value'],
}
function byAffinity(results, intents) {
  const kinds = new Set([...intents].flatMap((intent) => AFFINITY[intent] ?? []))
  if (kinds.size === 0) return results
  return [...results.filter((result) => kinds.has(result.doc.kind)), ...results.filter((result) => !kinds.has(result.doc.kind))]
}

/** Ý định chỉ là DẠNG câu hỏi ("là gì", "chào") — không nói câu hỏi thuộc chủ đề nào. */
const FORM_INTENTS = new Set(['about', 'greeting', 'thanks'])
const topical = (intents) => new Set([...intents].filter((intent) => !FORM_INTENTS.has(intent)))
const sameSet = (a, b) => a.size === b.size && [...a].every((entry) => b.has(entry))
const subset = (a, b) => [...a].every((entry) => b.has(entry))
/** Câu hỏi FAQ cùng chủ đề với câu khách hỏi: mọi ý định chủ đề của khách đều có trong FAQ. */
const faqIntents = (bot, id) => detectIntents(phrase(entryById(bot.faq, id)?.question ?? ''))

/** FAQ chỉ so với câu hỏi + từ khoá, KHÔNG với câu trả lời (dài, chữ gì cũng có). */
const FAQ_FIELDS = ['title', 'keywords']

const entryById = (list, id) => (Array.isArray(list) ? list.find((entry) => entry.id === id) : null)
const labelOf = (list, id) => {
  const entry = entryById(list, id)
  return entry?.label ?? entry?.title ?? null
}

// ---------------------------------------------------------------------------------------
// Thẻ cho từng loại thực thể. `null` khi không tra được (mục vừa bị xoá, khối vừa tắt…).
// ---------------------------------------------------------------------------------------

function courseCard(t, id) {
  const courses = t.courses
  const item = entryById(courses?.items, id)
  if (!item) return null
  const A = t.chatbot.actions
  const chips = [labelOf(courses.stages, item.stage), labelOf(courses.topics, item.topic) ?? courses.levels?.[item.level]]
  return {
    key: `course:${id}`,
    kind: 'course',
    title: item.title,
    subtitle: chips.filter(Boolean).join(' · '),
    badge: item.comingSoon ? courses.comingSoon : null,
    text: clip(item.description),
    image: item.image ?? null,
    facts: [],
    actions: [
      { type: 'course', id, label: A.viewCourse, primary: true },
      { type: 'register', courseId: id, registerKind: 'course', label: A.registerCourse },
    ],
  }
}

function areaCard(t, id) {
  const item = entryById(t.facilities?.items, id)
  if (!item) return null
  const group = entryById(t.facilities.groups, item.group)
  return {
    key: `area:${id}`,
    kind: 'area',
    title: item.title,
    subtitle: group?.title ?? '',
    text: clip(item.description),
    image: item.image ?? null,
    facts: [],
    actions: [{ type: 'area', id, label: t.chatbot.actions.viewArea, primary: true }],
  }
}

function equipmentCard(t, id) {
  const machine = entryById(t.equipment?.items, id)
  const area = machine ? entryById(t.facilities?.items, machine.facility) : null
  if (!machine || !area) return null
  return {
    key: `equipment:${id}`,
    kind: 'equipment',
    title: machine.name,
    subtitle: [machine.type, area.title].filter(Boolean).join(' · '),
    text: '',
    image: machine.image ?? null,
    contain: true,
    facts: [],
    actions: [{ type: 'area', id: area.id, label: t.chatbot.actions.viewArea, primary: true }],
  }
}

/** Khối (nhóm) hoạt động chứa một mục — cùng luật suy từ `kind` như Activities.jsx. */
const activityGroup = (activities, item) =>
  activities.groups?.find((group) => group.kinds?.includes(item.kind)) ?? activities.groups?.at(-1) ?? null

function activityCard(t, id) {
  const activities = t.activities
  const item = entryById(activities?.items, id)
  if (!item) return null
  const group = activityGroup(activities, item)
  // Cùng luật với nút trên trang: form sự kiện / form tự tạo / link ngoài, admin chọn (API 30).
  const register = eventRegister(t, item)
  const actions = []
  const registerLabel = t.chatbot.actions.registerEvent
  if (register?.action === 'link') actions.push({ type: 'link', href: register.href, label: registerLabel, primary: true })
  else if (register?.action === 'form') {
    actions.push({ type: 'form', formId: register.formId, eventId: id, label: registerLabel, primary: true })
  } else if (register) actions.push({ type: 'event', id, label: registerLabel, primary: true })
  if (group) actions.push({ type: 'link', href: `#${group.id}`, label: t.chatbot.actions.goTo })
  return {
    key: `activity:${id}`,
    kind: 'activity',
    title: item.title,
    subtitle: [activities.kinds?.[item.kind], item.date].filter(Boolean).join(' · '),
    text: clip(item.description, 140),
    image: item.image ?? null,
    contain: true,
    facts: [
      item.time && { icon: 'clock', text: item.time },
      item.venue && { icon: 'map', text: item.venue },
      item.fee && { icon: 'ticket', text: item.fee },
    ].filter(Boolean),
    actions,
  }
}

function projectCard(t, id) {
  const item = entryById(t.projects?.items, id)
  if (!item) return null
  return {
    key: `project:${id}`,
    kind: 'project',
    title: item.title,
    subtitle: t.projects.statuses?.[item.status] ?? '',
    text: clip(item.description),
    image: item.image ?? null,
    contain: true,
    facts: [],
    actions: [{ type: 'link', href: '#projects', label: t.chatbot.actions.goTo }],
  }
}

function memberCard(t, id) {
  const member = entryById(t.team?.members, id)
  if (!member) return null
  return {
    key: `member:${id}`,
    kind: 'member',
    title: member.name,
    subtitle: member.role ?? '',
    text: member.education ?? '',
    image: member.image ?? null,
    round: true,
    facts: [],
    actions: [{ type: 'link', href: '#team', label: t.chatbot.actions.goTo }],
  }
}

function partnerCard(t, id) {
  const item = entryById(t.partners?.items, id)
  if (!item) return null
  return {
    key: `partner:${id}`,
    kind: 'partner',
    title: item.name,
    subtitle: '',
    text: '',
    image: item.image ?? null,
    contain: true,
    facts: [],
    actions: [{ type: 'link', href: '#partners', label: t.chatbot.actions.goTo }],
  }
}

function pillarCard(t, kind, id) {
  const pillars = t.pillars
  const item = entryById(kind === 'value' ? pillars?.values : pillars?.items, id)
  if (!item) return null
  return {
    key: `${kind}:${id}`,
    kind,
    title: item.title,
    subtitle: kind === 'value' ? pillars.valuesTitle : pillars.missionTitle,
    text: clip(item.description, 180),
    image: null,
    facts: [],
    actions: [{ type: 'link', href: '#about', label: t.chatbot.actions.goTo }],
  }
}

function statCard(t, id, lang) {
  const item = entryById(t.stats?.items, id)
  if (!item) return null
  const value = typeof item.value === 'number' ? item.value.toLocaleString(lang === 'en' ? 'en-US' : 'vi-VN') : item.value
  return { key: `stat:${id}`, kind: 'stat', title: `${value}${item.suffix ?? ''}`, subtitle: item.label, text: '', image: null, facts: [], actions: [] }
}

function cardFor(t, doc, lang) {
  switch (doc.kind) {
    case 'course':
      return courseCard(t, doc.id)
    case 'area':
      return areaCard(t, doc.id)
    case 'equipment':
      return equipmentCard(t, doc.id)
    case 'activity':
      return activityCard(t, doc.id)
    case 'project':
      return projectCard(t, doc.id)
    case 'member':
      return memberCard(t, doc.id)
    case 'partner':
      return partnerCard(t, doc.id)
    case 'pillar':
    case 'value':
      return pillarCard(t, doc.kind, doc.id)
    case 'stat':
      return statCard(t, doc.id, lang)
    default:
      return null
  }
}

// ---------------------------------------------------------------------------------------
// Câu trả lời
// ---------------------------------------------------------------------------------------

const reply = (fields) => ({ text: '', lines: [], cards: [], actions: [], more: null, mood: 'happy', answered: true, matched: null, ...fields })

function contactAnswer(t) {
  const bot = t.chatbot
  const contact = t.footer?.contact ?? {}
  const numbers = phoneNumbers(contact.phone)
  const social = (t.footer?.social?.items ?? []).filter((item) => /^https:\/\//.test(item.href ?? ''))
  return reply({
    text: bot.replies.contact,
    lines: [
      contact.address && { icon: 'map', text: contact.address },
      contact.phone && { icon: 'phone', text: contact.phone },
      contact.email && { icon: 'mail', text: contact.email, href: `mailto:${contact.email}` },
    ].filter(Boolean),
    actions: [
      ...numbers.map((number, index) => ({ type: 'link', href: telHref(number), label: fill(bot.actions.call, { phone: number }), primary: index === 0 })),
      contact.email && { type: 'link', href: `mailto:${contact.email}`, label: bot.actions.email },
      ...social.map((item) => ({ type: 'link', href: item.href, label: item.label })),
    ].filter(Boolean),
    matched: { kind: 'contact', id: 'contact' },
  })
}

function faqAnswer(t, id) {
  const entry = entryById(t.chatbot.faq, id)
  if (!entry) return null
  const actions = entry.href && entry.href !== '#' ? [{ type: 'link', href: entry.href, label: t.chatbot.actions.goTo }] : []
  return reply({ text: entry.answer, actions, matched: { kind: 'faq', id } })
}

function cardsAnswer(t, lang, results, text) {
  const cards = []
  const seen = new Set()
  for (const { doc } of results) {
    if (doc.kind === 'about') continue
    const card = cardFor(t, doc, lang)
    if (!card || seen.has(card.key)) continue
    seen.add(card.key)
    cards.push(card)
    if (cards.length >= 3) break
  }
  if (cards.length === 0) return null
  return reply({ text, cards, matched: { kind: cards[0].kind, id: cards[0].key.split(':')[1] } })
}

/** Danh sách có giới hạn + "còn N mục khác" kèm neo tới khối trên trang. */
function listAnswer(t, text, cards, href, matched) {
  const shown = cards.filter(Boolean)
  if (shown.length === 0) return null
  const extra = shown.length - LIST_LIMIT
  return reply({
    text,
    cards: shown.slice(0, LIST_LIMIT),
    more: extra > 0 ? fill(t.chatbot.replies.more, { count: extra }) : null,
    actions: href ? [{ type: 'link', href, label: t.chatbot.actions.goTo }] : [],
    matched,
  })
}

/** Các cấp học nhắc tới trong câu hỏi — nhãn lấy từ dữ liệu (cả hai bản) cộng bí danh. */
function matchStages(asked, vi, en) {
  const stageList = (dict) => dict?.courses?.stages ?? []
  const partsOf = (stage) => {
    const all = [stage.label, stage.short]
      .filter(Boolean)
      .flatMap((label) => label.split(/[–/&,]| và | and /i))
      .map((part) => part.trim())
      .filter((part) => part.length >= 2)
    return all
  }
  const parts = new Map()
  for (const stage of [...stageList(vi), ...stageList(en)]) {
    const list = parts.get(stage.id) ?? []
    list.push(...partsOf(stage), ...(STAGE_ALIASES[stage.id] ?? []))
    parts.set(stage.id, list)
  }
  const matched = new Set()
  const words = new Set()
  for (const [id, list] of parts) {
    for (const part of list) {
      const needle = phrase(part)
      if (needle.trim() && asked.includes(needle)) {
        matched.add(id)
        for (const term of terms(part)) words.add(term)
      }
    }
  }
  // Cấp ghép ("Tiểu học – THCS") đi kèm khi khách hỏi một trong hai cấp con của nó.
  const matchedParts = new Set([...matched].flatMap((id) => (parts.get(id) ?? []).map((part) => phrase(part))))
  for (const [id, list] of parts) {
    if (!matched.has(id) && list.some((part) => matchedParts.has(phrase(part)))) matched.add(id)
  }
  return { ids: matched, words }
}

function coursesByStage(t, lang, query, index, stages) {
  const courses = t.courses
  const ignore = new Set([...GENERIC, ...stages.words])
  const { results, unigrams } = search(index, query, { ignore, kinds: new Set(['course']), limit: 40 })
  const inStage = (item) => stages.ids.has(item.stage)
  // Còn chữ nội dung ("khóa ROBOT cho tiểu học") thì lọc tiếp theo kết quả tìm; không thì cả cấp.
  const filtered =
    unigrams.length > 0
      ? results.filter((result) => isWeak(result)).map((result) => entryById(courses.items, result.doc.id)).filter((item) => item && inStage(item))
      : []
  const picked = filtered.length > 0 ? filtered : (courses.items ?? []).filter(inStage)
  if (picked.length === 0) return null
  // Tên cấp hiển thị: cấp "đơn" đầu tiên khớp (không phải cấp ghép).
  const named = (courses.stages ?? []).find((stage) => stages.ids.has(stage.id) && !stage.id.includes('-')) ?? (courses.stages ?? []).find((stage) => stages.ids.has(stage.id))
  const firstGroup = picked[0].group
  return listAnswer(
    t,
    fill(t.chatbot.replies.coursesByStage, { count: picked.length, stage: named?.label?.toLowerCase?.() ?? '' }),
    picked.map((item) => courseCard(t, item.id)),
    firstGroup ? `#courses-${firstGroup}` : '#courses',
    { kind: 'stage', id: [...stages.ids][0] },
  )
}

/**
 * Nhóm khóa học mà câu hỏi gọi tên ("khóa học STEM", "chương trình trải nghiệm"): mọi chữ nội
 * dung của câu hỏi nằm trong tên nhóm (bản VI hoặc EN). Nhiều nhóm cùng khớp thì lấy nhóm có
 * tên ngắn nhất — "STEM" là "Khóa học STEM", không phải "Chương trình trải nghiệm STEM".
 */
function matchCourseGroup(t, vi, en, unigrams) {
  if (unigrams.length === 0) return null
  let best = null
  for (const group of t.courses?.groups ?? []) {
    for (const dict of [vi, en]) {
      const title = entryById(dict?.courses?.groups, group.id)?.title
      if (!title) continue
      const words = new Set(terms(title).filter((term) => !term.includes(' ') && !GENERIC.has(term)))
      if (words.size === 0 || !unigrams.every((word) => words.has(word))) continue
      if (!best || words.size < best.size) best = { group, size: words.size }
    }
  }
  return best?.group ?? null
}

function courseGroupAnswer(t, group) {
  const items = (t.courses.items ?? []).filter((item) => item.group === group.id)
  return listAnswer(
    t,
    fill(t.chatbot.replies.coursesInGroup ?? t.chatbot.replies.courses, { group: group.title, count: items.length }),
    items.map((item) => courseCard(t, item.id)),
    `#courses-${group.id}`,
    { kind: 'group', id: group.id },
  )
}

function registerAnswer(t, strong, intents) {
  const bot = t.chatbot
  const target = byAffinity(strong, intents).find((result) => result.doc.kind === 'course' || result.doc.kind === 'activity')
  if (target && !intents.has('member')) {
    const card = cardFor(t, target.doc)
    if (card) return reply({ text: bot.replies.register, cards: [card], matched: { kind: target.doc.kind, id: target.doc.id } })
  }
  const member = { type: 'register', registerKind: 'member', label: bot.actions.registerMember }
  const course = { type: 'register', registerKind: 'course', label: bot.actions.registerAdvice }
  const actions = intents.has('member') ? [{ ...member, primary: true }, course] : [{ ...course, primary: true }, member]
  return reply({ text: bot.replies.register, actions, matched: { kind: 'register', id: intents.has('member') ? 'member' : 'course' } })
}

function teamAnswer(t) {
  const team = t.team
  const lead = team?.members?.find((member) => member.lead)
  if (!lead) return null
  return reply({
    text: fill(t.chatbot.replies.team, { count: team.members.length, lead: lead.name, role: lead.role }),
    cards: [memberCard(t, lead.id)].filter(Boolean),
    matched: { kind: 'member', id: lead.id },
  })
}

function activitiesAnswer(t, competitions) {
  const activities = t.activities
  const groups = (activities?.groups ?? []).filter((group) => group.kinds?.includes('competition') === competitions)
  if (groups.length === 0) return null
  const kinds = new Set(groups.flatMap((group) => group.kinds ?? []))
  const items = (activities.items ?? []).filter((item) => kinds.has(item.kind))
  return listAnswer(
    t,
    competitions ? t.chatbot.replies.competitions : t.chatbot.replies.events,
    items.map((item) => activityCard(t, item.id)),
    `#${groups[0].id}`,
    { kind: 'list', id: competitions ? 'competitions' : 'events' },
  )
}

function coursesAnswer(t) {
  const courses = t.courses
  const groups = courses?.groups ?? []
  const items = courses?.items ?? []
  if (items.length === 0) return null
  return reply({
    text: fill(t.chatbot.replies.courses, { count: items.length }),
    cards: groups.map((group) => ({
      key: `group:${group.id}`,
      kind: 'group',
      title: group.title,
      subtitle: '',
      text: clip(group.description, 160),
      image: null,
      facts: [],
      actions: [{ type: 'link', href: `#courses-${group.id}`, label: t.chatbot.actions.goTo, primary: true }],
    })),
    matched: { kind: 'list', id: 'courses' },
  })
}

function facilitiesAnswer(t) {
  const facilities = t.facilities
  const items = facilities?.items ?? []
  if (items.length === 0) return null
  const groups = facilities.groups ?? []
  if (groups.length === 0) {
    return listAnswer(t, t.chatbot.replies.facilities, items.map((item) => areaCard(t, item.id)), '#facilities', { kind: 'list', id: 'facilities' })
  }
  return reply({
    text: t.chatbot.replies.facilities,
    cards: groups.map((group) => ({
      key: `space:${group.id}`,
      kind: 'space',
      title: group.title,
      subtitle: items
        .filter((item) => item.group === group.id)
        .map((item) => item.title)
        .join(' · '),
      text: clip(group.description, 160),
      image: null,
      facts: [],
      actions: [{ type: 'link', href: `#facilities-${group.id}`, label: t.chatbot.actions.goTo, primary: true }],
    })),
    matched: { kind: 'list', id: 'facilities' },
  })
}

function aboutAnswer(t) {
  const pillars = t.pillars
  if (!pillars) return null
  return reply({
    text: [t.chatbot.replies.about, pillars.description].filter(Boolean).join('\n\n'),
    cards: (pillars.items ?? []).map((item) => pillarCard(t, 'pillar', item.id)).filter(Boolean),
    matched: { kind: 'about', id: 'about' },
  })
}

function fallbackAnswer(t) {
  const bot = t.chatbot
  const numbers = phoneNumbers(t.footer?.contact?.phone)
  return reply({
    text: fill(bot.replies.fallback, { phone: numbers[0] ?? '' }),
    actions: numbers.slice(0, 1).map((number) => ({ type: 'link', href: telHref(number), label: fill(bot.actions.call, { phone: number }) })),
    mood: 'confused',
    answered: false,
  })
}

/**
 * `ctx`: `{ t, vi, en, lang }` — `t` là từ điển đang xem; `vi` / `en` để dựng chỉ mục gộp.
 * Trả `null` khi câu hỏi rỗng.
 */
export function answer(query, { t, vi, en, lang = 'vi' }) {
  const text = String(query ?? '').trim()
  if (!text || !t?.chatbot) return null
  const bot = t.chatbot
  const asked = phrase(text)
  const intents = detectIntents(asked)
  const index = getIndex(vi ?? t, en ?? t)
  const visible = (key) => Boolean(t[key]) && !isHidden(t, key)

  // 1. Chào / cảm ơn suông.
  const onlySmallTalk = [...intents].every((intent) => intent === 'greeting' || intent === 'thanks')
  if ((intents.has('greeting') || intents.has('thanks')) && onlySmallTalk && isSmallTalk(text)) {
    return reply({
      text: intents.has('thanks') ? bot.replies.thanks : bot.replies.greeting,
      mood: 'wave',
      matched: { kind: 'smalltalk', id: intents.has('thanks') ? 'thanks' : 'greeting' },
    })
  }

  // 2. FAQ. Hai đường, cả hai phải CHẮC:
  //    - chữ nội dung (bỏ từ chỉ ý định) khớp câu hỏi FAQ — "STEM Lab là gì";
  //    - câu hỏi chỉ toàn từ chỉ ý định ("làm thành viên") thì so trên toàn bộ chữ, nhưng TẬP Ý
  //      ĐỊNH phải trùng với câu hỏi FAQ: "có những khóa học nào" {khóa học} không được rơi vào
  //      "Đăng ký khóa học như thế nào?" {đăng ký, khóa học}.
  const faqByContent = search(index, text, { ignore: GENERIC, kinds: FAQ_KINDS, limit: 3, fields: FAQ_FIELDS })
  let faq = faqByContent.results.find((result) => subset(topical(intents), topical(faqIntents(bot, result.doc.id)))) ?? null
  if (faqByContent.unigrams.length === 0 && intents.size > 0) {
    const whole = search(index, text, { kinds: FAQ_KINDS, limit: 3, fields: FAQ_FIELDS }).results.find((result) =>
      sameSet(topical(faqIntents(bot, result.doc.id)), topical(intents)),
    )
    faq = whole ?? null
  }
  if (faq && isStrong(faq, FAQ_STRONG)) {
    const found = faqAnswer(t, faq.doc.id)
    if (found) return found
  }

  // 3. Liên hệ. Hỏi CHỖ ("ở đâu") chỉ thành địa chỉ khi không có thực thể nào khớp chắc.
  if (intents.has('contact')) return contactAnswer(t)
  const stages = visible('courses') ? matchStages(asked, vi ?? t, en ?? t) : { ids: new Set(), words: new Set() }
  const entity = search(index, text, { ignore: new Set([...GENERIC, ...stages.words]), kinds: ENTITY_KINDS, limit: 8 })
  const strong = entity.results.filter((result) => isStrong(result))
  if (intents.has('location') && strong.length === 0) return contactAnswer(t)

  // 4. Cấp học.
  if (stages.ids.size > 0 && (intents.has('courses') || entity.unigrams.length === 0 || strong.some((result) => result.doc.kind === 'course'))) {
    const found = coursesByStage(t, lang, text, index, stages)
    if (found) return found
  }

  // 4b. Gọi tên một nhóm khóa học.
  if (intents.has('courses') && !intents.has('register') && visible('courses')) {
    const group = matchCourseGroup(t, vi ?? t, en ?? t, entity.unigrams)
    if (group) {
      const found = courseGroupAnswer(t, group)
      if (found) return found
    }
  }

  // 5. Đăng ký.
  if (intents.has('register') || (intents.has('member') && entity.unigrams.length === 0)) return registerAnswer(t, strong, intents)

  // 6. Giám đốc / người phụ trách.
  if (intents.has('lead') && visible('team')) {
    const found = teamAnswer(t)
    if (found) return found
  }

  // 7. Thực thể khớp chắc.
  if (strong.length > 0) {
    const ranked = byAffinity(strong, intents)
    if (ranked[0].doc.kind === 'about') return aboutAnswer(t)
    const found = cardsAnswer(t, lang, ranked, bot.replies.results)
    if (found) return found
  }

  // 8. Ý định chung.
  const lists = [
    ['competitions', () => visible('activities') && activitiesAnswer(t, true)],
    ['events', () => visible('activities') && activitiesAnswer(t, false)],
    ['courses', () => visible('courses') && coursesAnswer(t)],
    ['equipment', () => visible('facilities') && facilitiesAnswer(t)],
    ['team', () => visible('team') && teamAnswer(t)],
    ['projects', () => visible('projects') && listAnswer(t, bot.replies.projects, (t.projects.items ?? []).map((item) => projectCard(t, item.id)), '#projects', { kind: 'list', id: 'projects' })],
    ['partners', () => visible('partners') && listAnswer(t, bot.replies.partners, (t.partners.items ?? []).map((item) => partnerCard(t, item.id)), '#partners', { kind: 'list', id: 'partners' })],
    ['about', () => visible('pillars') && aboutAnswer(t)],
  ]
  for (const [intent, build] of lists) {
    if (!intents.has(intent)) continue
    const found = build()
    if (found) return found
  }

  // 9. Khớp vừa phải.
  const weak = byAffinity(
    entity.results.filter((result) => isWeak(result)),
    intents,
  )
  if (weak.length > 0) {
    if (weak[0].doc.kind === 'about') return aboutAnswer(t)
    const found = cardsAnswer(t, lang, weak, bot.replies.results)
    if (found) return found
  }
  if (faq && isWeak(faq, FAQ_WEAK)) {
    const found = faqAnswer(t, faq.doc.id)
    if (found) return found
  }
  if (intents.has('greeting') || intents.has('thanks')) {
    return reply({ text: intents.has('thanks') ? bot.replies.thanks : bot.replies.greeting, mood: 'wave', matched: { kind: 'smalltalk', id: 'greeting' } })
  }

  // 10. Không hiểu.
  return fallbackAnswer(t)
}

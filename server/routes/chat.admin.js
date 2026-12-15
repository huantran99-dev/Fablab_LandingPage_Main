/**
 * Nhật ký câu hỏi của trợ lý ảo FabBot (API 28): tổng quan, danh sách có lọc + phân trang, xuất
 * CSV, xoá một dòng / xoá hết. Dữ liệu ghi ở `POST /api/chat/log` (public.write.js), tự xoá sau
 * `chatLogRetentionDays` (retention.js).
 *
 * Ẩn danh: không IP, không user agent. `session` là id ngẫu nhiên theo tab — chỉ trả về 6 ký tự
 * đầu, đủ để admin thấy hai câu thuộc cùng một cuộc trò chuyện.
 *
 * `/chat-logs/summary` và `/chat-logs/export` phải khai TRƯỚC `/chat-logs/:id`.
 */
import { Router } from 'express'

import { requireCsrf, requireSameOrigin, requireSession } from '../auth/middleware.js'
import { foldQuestion } from '../content/chatText.js'
import { getDb } from '../db/index.js'

export const chatRouter = Router()

chatRouter.use('/chat-logs', requireSameOrigin, requireSession)

const COLUMNS = `id, created_at AS createdAt, day, session, locale, question, folded,
  matched_kind AS matchedKind, matched_id AS matchedId, answered`

const DAY = /^\d{4}-\d{2}-\d{2}$/
const str = (value) => (typeof value === 'string' ? value.trim() : '')

const shape = (row) => ({ ...row, session: row.session.slice(0, 6), answered: row.answered === 1 })

function buildFilter(query) {
  const where = []
  const params = []
  const answered = str(query.answered)
  if (answered === '0' || answered === '1') {
    where.push('answered = ?')
    params.push(Number(answered))
  }
  const from = str(query.from)
  if (DAY.test(from)) {
    where.push('day >= ?')
    params.push(from)
  }
  const to = str(query.to)
  if (DAY.test(to)) {
    where.push('day <= ?')
    params.push(to)
  }
  // Tìm trên chuỗi đã chuẩn hoá: gõ có dấu hay không dấu đều ra.
  const q = foldQuestion(str(query.q).slice(0, 100))
  if (q) {
    where.push("folded LIKE ? ESCAPE '\\'")
    params.push(`%${q.replace(/[\\%_]/g, (char) => `\\${char}`)}%`)
  }
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', params }
}

chatRouter.get('/chat-logs', (req, res) => {
  const db = getDb()
  const page = Math.max(1, Number.parseInt(str(req.query.page), 10) || 1)
  const pageSize = Math.min(100, Math.max(10, Number.parseInt(str(req.query.pageSize), 10) || 25))
  const filter = buildFilter(req.query)
  const total = db.prepare(`SELECT COUNT(*) AS n FROM chat_log ${filter.sql}`).get(...filter.params).n
  const items = db
    .prepare(`SELECT ${COLUMNS} FROM chat_log ${filter.sql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
    .all(...filter.params, pageSize, (page - 1) * pageSize)
    .map(shape)
  res.json({ items, total, page, pageSize })
})

/**
 * Tổng quan N ngày gần nhất (mặc định 30): số câu, tỉ lệ trả lời được, số cuộc trò chuyện, câu
 * hỏi hay gặp và câu chưa trả lời được — gom theo chuỗi đã chuẩn hoá, kèm một câu mẫu (câu mới
 * nhất) để admin đọc có dấu.
 */
chatRouter.get('/chat-logs/summary', (req, res) => {
  const db = getDb()
  const days = Math.min(90, Math.max(1, Number.parseInt(str(req.query.days), 10) || 30))
  const since = new Date(Date.now() + 7 * 3600_000 - (days - 1) * 86_400_000).toISOString().slice(0, 10)
  const totals = db
    .prepare(
      `SELECT COUNT(*) AS total, COALESCE(SUM(answered), 0) AS answered, COUNT(DISTINCT session) AS sessions
         FROM chat_log WHERE day >= ?`,
    )
    .get(since)
  const grouped = (where) =>
    db
      .prepare(
        `SELECT folded, COUNT(*) AS count, MAX(created_at) AS lastAt,
                (SELECT question FROM chat_log AS sample
                  WHERE sample.folded = chat_log.folded ORDER BY created_at DESC LIMIT 1) AS question,
                (SELECT locale FROM chat_log AS sample
                  WHERE sample.folded = chat_log.folded ORDER BY created_at DESC LIMIT 1) AS locale
           FROM chat_log WHERE day >= ? ${where}
          GROUP BY folded ORDER BY count DESC, lastAt DESC LIMIT 20`,
      )
      .all(since)
  res.json({
    days,
    since,
    total: totals.total,
    answered: totals.answered,
    sessions: totals.sessions,
    top: grouped(''),
    unanswered: grouped('AND answered = 0'),
  })
})

const vnTime = (iso) => (iso ? new Date(new Date(iso).getTime() + 7 * 3600_000).toISOString().slice(0, 16).replace('T', ' ') : '')

/** Một ô CSV — chặn công thức Excel (`= + - @`): câu hỏi do người ngoài gõ. */
function cell(value) {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

chatRouter.get('/chat-logs/export', (req, res) => {
  const filter = buildFilter(req.query)
  const rows = getDb()
    .prepare(`SELECT ${COLUMNS} FROM chat_log ${filter.sql} ORDER BY created_at DESC, id DESC`)
    .all(...filter.params)
    .map(shape)
  const header = ['Mã', 'Thời gian', 'Cuộc trò chuyện', 'Ngôn ngữ', 'Câu hỏi', 'Trả lời được', 'Khớp loại', 'Khớp mục']
  const lines = [header.map(cell).join(',')]
  for (const row of rows) {
    lines.push(
      [row.id, vnTime(row.createdAt), row.session, row.locale, row.question, row.answered ? 'Có' : 'Không', row.matchedKind, row.matchedId]
        .map(cell)
        .join(','),
    )
  }
  const stamp = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10).replaceAll('-', '')
  console.info(`[chat] xuat CSV ${rows.length} dong`)
  res.set('content-type', 'text/csv; charset=utf-8')
  res.set('content-disposition', `attachment; filename="cau-hoi-tro-ly-ao-${stamp}.csv"`)
  res.set('cache-control', 'no-store')
  res.send(`﻿${lines.join('\r\n')}\r\n`)
})

/** Xoá HẾT nhật ký (admin xác nhận ở dashboard). */
chatRouter.delete('/chat-logs', requireCsrf, (_req, res) => {
  const deleted = getDb().prepare('DELETE FROM chat_log').run().changes
  console.info(`[chat] xoa toan bo nhat ky: ${deleted} dong`)
  res.json({ deleted })
})

chatRouter.delete('/chat-logs/:id', requireCsrf, (req, res) => {
  const id = Number.parseInt(req.params.id, 10)
  if (!Number.isInteger(id) || id <= 0 || String(id) !== req.params.id) {
    res.status(404).json({ error: 'khong tim thay cau hoi', id: req.params.id })
    return
  }
  const deleted = getDb().prepare('DELETE FROM chat_log WHERE id = ?').run(id).changes
  if (!deleted) {
    res.status(404).json({ error: 'khong tim thay cau hoi', id: req.params.id })
    return
  }
  res.json({ deleted })
})

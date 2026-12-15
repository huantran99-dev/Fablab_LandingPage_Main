import { useEffect, useState } from 'react'

import { PageHeader } from '../layout/PageHeader'
import { api, chatLogsExportUrl, describeError } from '../lib/api'
import { formatDateTime } from '../lib/paths'
import { setPrefill } from '../lib/prefill'
import { Alert } from '../ui/Alert'
import { Badge } from '../ui/Badge'
import { Button, IconButton, LinkButton } from '../ui/Button'
import { Card } from '../ui/Card'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Input } from '../ui/Field'
import { Icon } from '../ui/Icon'
import { useToast } from '../ui/toastContext'

const PAGE_SIZE = 25
const SUMMARY_DAYS = 30

/** `matched.kind` của src/lib/chatbot/answer.js → nhãn đọc được. */
const KIND_LABELS = {
  faq: 'Câu hỏi thường gặp',
  course: 'Khóa học',
  stage: 'Khóa học theo cấp học',
  group: 'Nhóm khóa học',
  area: 'Khu vực',
  space: 'Không gian',
  equipment: 'Thiết bị',
  activity: 'Hoạt động',
  project: 'Dự án',
  member: 'Đội ngũ',
  partner: 'Đối tác',
  about: 'Giới thiệu',
  pillar: 'Giới thiệu',
  value: 'Giới thiệu',
  stat: 'Số liệu',
  contact: 'Liên hệ',
  register: 'Đăng ký',
  list: 'Danh sách',
  smalltalk: 'Chào hỏi',
}
const LANGUAGE_LABELS = { vi: 'VI', en: 'EN' }

/** Chuyển sang trang soạn "Trợ lý ảo" với form thêm câu hỏi thường gặp đã điền sẵn câu hỏi. */
function addToFaq(question, locale) {
  setPrefill('chatbot.faq', { [locale === 'en' ? 'en' : 'vi']: { question } })
  window.location.assign('#/sections/chatbot')
}

function Matched({ entry }) {
  if (!entry.answered) return <Badge color="warning">Chưa trả lời được</Badge>
  const label = KIND_LABELS[entry.matchedKind] ?? entry.matchedKind ?? 'Đã trả lời'
  return (
    <Badge color="success" title={entry.matchedId ?? undefined}>
      {label}
    </Badge>
  )
}

function Kpi({ label, value, hint }) {
  return (
    <Card bodyClassName="p-5!">
      <p className="text-theme-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">{value}</p>
      {hint && <p className="mt-1 text-theme-xs text-gray-500">{hint}</p>}
    </Card>
  )
}

/** Câu hỏi gom theo chuỗi đã chuẩn hoá (máy chủ): câu mẫu mới nhất + số lần. */
function GroupList({ title, description, rows, empty, withFaq }) {
  return (
    <Card title={title} description={description} bodyClassName="p-0!">
      {rows.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-gray-500 sm:px-6">{empty}</p>
      ) : (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {rows.map((row) => (
            <li key={row.folded} className="flex items-center gap-3 px-5 py-3 sm:px-6">
              <span className="w-8 shrink-0 text-right text-theme-sm font-semibold text-gray-800 tabular-nums dark:text-white/90">{row.count}</span>
              <div className="min-w-0 flex-1">
                <p className="text-theme-sm break-words text-gray-800 dark:text-white/90">{row.question}</p>
                <p className="text-theme-xs text-gray-500">
                  {LANGUAGE_LABELS[row.locale] ?? row.locale} · lần cuối {formatDateTime(row.lastAt)}
                </p>
              </div>
              {withFaq && (
                <Button size="xs" variant="outline" icon="plus" onClick={() => addToFaq(row.question, row.locale)}>
                  Thêm vào FAQ
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/**
 * Câu khách đã hỏi trợ lý ảo FabBot (API 28). Ẩn danh: không IP; số điện thoại / email trong câu
 * hỏi đã bị che thành [***]; tự xoá sau 90 ngày. Mục đích: thấy câu FabBot chưa trả lời được để
 * bổ sung FAQ ("Thêm vào FAQ" mở form thêm câu hỏi đã điền sẵn).
 */
export function ChatLogsPage() {
  const toast = useToast()
  const [answered, setAnswered] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [summary, setSummary] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [confirmAll, setConfirmAll] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 300)
    return () => clearTimeout(timer)
  }, [query])

  const params = { answered, from, to, q: search, page, pageSize: PAGE_SIZE }
  const paramsKey = JSON.stringify(params)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const result = await api.chatLogs(JSON.parse(paramsKey))
        if (cancelled) return
        setData(result)
        setLoadError(null)
      } catch (caught) {
        if (!cancelled) setLoadError(describeError(caught))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [paramsKey, reloadToken])

  useEffect(() => {
    let cancelled = false
    api
      .chatSummary(SUMMARY_DAYS)
      .then((result) => {
        if (!cancelled) setSummary(result)
      })
      .catch((caught) => {
        if (!cancelled) setLoadError(describeError(caught))
      })
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const filterSetter = (setter) => (value) => {
    setter(value)
    setPage(1)
  }
  const refresh = () => setReloadToken((token) => token + 1)

  const removeOne = async (id) => {
    try {
      await api.deleteChatLog(id)
      refresh()
    } catch (caught) {
      toast({ tone: 'error', title: 'Không xoá được', message: describeError(caught) })
    }
  }

  const removeAll = async () => {
    setDeleting(true)
    try {
      const result = await api.deleteAllChatLogs()
      toast({ tone: 'success', title: 'Đã xoá nhật ký', message: `${result.deleted.toLocaleString('vi-VN')} câu hỏi đã bị xoá.` })
      setConfirmAll(false)
      setPage(1)
      refresh()
    } catch (caught) {
      toast({ tone: 'error', title: 'Không xoá được', message: describeError(caught) })
    } finally {
      setDeleting(false)
    }
  }

  const rate = summary && summary.total > 0 ? `${Math.round((summary.answered / summary.total) * 100)}%` : '—'
  const tabs = [
    ['', 'Tất cả'],
    ['0', 'Chưa trả lời được'],
    ['1', 'Đã trả lời'],
  ]
  const hasFilters = Boolean(answered || from || to || search)
  const total = data?.total ?? 0
  const first = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const last = Math.min(page * PAGE_SIZE, total)
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <>
      <PageHeader
        title="Câu hỏi trợ lý ảo"
        description="Câu khách đã hỏi FabBot — ẩn danh, số điện thoại và email đã được che, tự xoá sau 90 ngày. Câu FabBot chưa trả lời được thì thêm vào câu hỏi thường gặp."
        breadcrumb={[{ label: 'Tuyển sinh' }, { label: 'Câu hỏi trợ lý ảo' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <LinkButton href={chatLogsExportUrl(params)} download icon="download">
              Xuất CSV{hasFilters ? ' (theo bộ lọc)' : ''}
            </LinkButton>
            <Button variant="ghost-danger" icon="trash" onClick={() => setConfirmAll(true)} disabled={!summary || total === 0}>
              Xoá toàn bộ
            </Button>
          </div>
        }
      />

      <div className="space-y-6">
        {loadError && (
          <Alert tone="error" title="Không tải được nhật ký">
            {loadError}
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Kpi label={`Câu hỏi (${SUMMARY_DAYS} ngày)`} value={summary ? summary.total.toLocaleString('vi-VN') : '…'} />
          <Kpi label="Trả lời được" value={summary ? rate : '…'} hint="Phần còn lại FabBot trả lời bằng câu “chưa hiểu” kèm hotline." />
          <Kpi label="Cuộc trò chuyện" value={summary ? summary.sessions.toLocaleString('vi-VN') : '…'} hint="Mỗi tab trình duyệt là một cuộc." />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <GroupList
            title="Chưa trả lời được"
            description={`Hay gặp nhất trong ${SUMMARY_DAYS} ngày. Thêm vào FAQ để FabBot trả lời lần sau.`}
            rows={summary?.unanswered ?? []}
            empty={summary ? 'Chưa có câu nào FabBot không trả lời được.' : 'Đang tải…'}
            withFaq
          />
          <GroupList
            title="Hỏi nhiều nhất"
            description={`Gom theo câu (không phân biệt dấu, hoa thường) trong ${SUMMARY_DAYS} ngày.`}
            rows={summary?.top ?? []}
            empty={summary ? 'Chưa có câu hỏi nào.' : 'Đang tải…'}
          />
        </div>

        <Card bodyClassName="p-4! sm:p-5!">
          <div className="flex flex-col gap-4">
            <div className="scrollbar-thin -mx-1 overflow-x-auto px-1">
              <div className="inline-flex rounded-lg bg-gray-100 p-1 dark:bg-gray-800" role="tablist" aria-label="Lọc theo kết quả">
                {tabs.map(([value, label]) => (
                  <button
                    key={value || 'all'}
                    type="button"
                    role="tab"
                    aria-selected={answered === value}
                    onClick={() => filterSetter(setAnswered)(value)}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                      answered === value
                        ? 'bg-white text-gray-900 shadow-theme-xs dark:bg-gray-700 dark:text-white'
                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.6fr_160px_160px]">
              <div className="relative">
                <Icon name="search" size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400" />
                <Input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setPage(1)
                  }}
                  placeholder="Tìm trong câu hỏi (có dấu hay không đều được)…"
                  className="pl-10"
                  aria-label="Tìm câu hỏi"
                />
              </div>
              <Input type="date" aria-label="Từ ngày" value={from} max={to || undefined} onChange={(event) => filterSetter(setFrom)(event.target.value)} />
              <Input type="date" aria-label="Đến ngày" value={to} min={from || undefined} onChange={(event) => filterSetter(setTo)(event.target.value)} />
            </div>
          </div>
        </Card>

        <Card bodyClassName="p-0!">
          {!data ? (
            <p className="py-10 text-center text-sm text-gray-500">Đang tải danh sách…</p>
          ) : data.items.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-500">{hasFilters ? 'Không có câu hỏi nào khớp bộ lọc.' : 'Chưa có câu hỏi nào.'}</p>
          ) : (
            <div className="scrollbar-thin overflow-x-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <th scope="col" className="px-5 py-3 text-theme-xs font-medium whitespace-nowrap text-gray-500 sm:px-6">
                      Lúc
                    </th>
                    <th scope="col" className="py-3 pr-4 text-theme-xs font-medium text-gray-500">
                      Câu hỏi
                    </th>
                    <th scope="col" className="py-3 pr-4 text-theme-xs font-medium text-gray-500">
                      Kết quả
                    </th>
                    <th scope="col" className="py-3 pr-5 sm:pr-6">
                      <span className="sr-only">Thao tác</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((entry) => (
                    <tr key={entry.id} className="border-b border-gray-100 last:border-0 dark:border-gray-800">
                      <td className="px-5 py-3 align-top text-theme-xs whitespace-nowrap text-gray-500 sm:px-6">
                        {formatDateTime(entry.createdAt)}
                        <span className="block" title="Cùng mã = cùng một cuộc trò chuyện">
                          {LANGUAGE_LABELS[entry.locale] ?? entry.locale} · #{entry.session}
                        </span>
                      </td>
                      <td className="max-w-[460px] py-3 pr-4 align-top text-theme-sm break-words text-gray-800 dark:text-white/90">{entry.question}</td>
                      <td className="py-3 pr-4 align-top">
                        <Matched entry={entry} />
                      </td>
                      <td className="py-3 pr-5 text-right align-top whitespace-nowrap sm:pr-6">
                        {!entry.answered && (
                          <Button size="xs" variant="outline" icon="plus" onClick={() => addToFaq(entry.question, entry.locale)}>
                            Thêm vào FAQ
                          </Button>
                        )}
                        <IconButton size="xs" variant="ghost-danger" icon="trash" label={`Xoá câu hỏi #${entry.id}`} className="ml-1 align-middle" onClick={() => removeOne(entry.id)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data && total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-3 sm:px-6 dark:border-gray-800">
              <p className="text-theme-sm text-gray-500">
                {first}–{last} / {total.toLocaleString('vi-VN')}
              </p>
              <div className="flex gap-2">
                <Button size="xs" variant="outline" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
                  Trước
                </Button>
                <Button size="xs" variant="outline" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>
                  Sau
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmAll}
        title="Xoá toàn bộ câu hỏi?"
        message="Mọi câu khách đã hỏi FabBot sẽ bị xoá vĩnh viễn, không khôi phục được. Câu hỏi thường gặp không bị ảnh hưởng."
        confirmLabel="Xoá toàn bộ"
        busy={deleting}
        onConfirm={removeAll}
        onCancel={() => setConfirmAll(false)}
      />
    </>
  )
}

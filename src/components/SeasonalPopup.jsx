import { useEffect, useRef, useState } from 'react'
import { CloseIcon } from '../assets/icons/Icons'
import { useScrollLock } from '../hooks/useScrollLock'
import { useLanguage } from '../i18n/context'
import { useActiveSeason } from '../lib/season'
import { ActionButton } from './ui/ActionButton'
import { Button } from './ui/Button'
import { Pill } from './ui/Pill'

const TITLE_ID = 'seasonal-popup-title'
/** Khoá "đã xem" của bản trước 2026-12-17 (popup một lần mỗi sự kiện) — chỉ còn để dọn. */
const LEGACY_STORAGE_KEY = 'fablab-season-seen'
/** Mở sau chừng này (ms): không chen vào lần vẽ đầu, người xem kịp thấy trang trước. */
const OPEN_DELAY_MS = 1200
/** Tab đang ẩn hoặc đang có popup khác mở thì thử lại sau chừng này. */
const RETRY_MS = 1500

try {
  localStorage.removeItem(LEGACY_STORAGE_KEY)
} catch {
  /* chế độ riêng tư ném lỗi — không có gì để dọn */
}

/**
 * Popup quảng cáo của sự kiện mùa — hiện MỖI LẦN TẢI TRANG (người dùng chọn 2026-12-17; trước
 * đó là một lần mỗi sự kiện, nhớ bằng localStorage). Trong cùng một lượt tải chỉ hiện một
 * lần: nhớ theo `season.id`, KHÔNG theo nội dung — `/api/content` thay nóng bản snapshot
 * (object mới) không làm popup bật lại sau khi người xem đã đóng.
 *
 * `<dialog>` gốc + `showModal()` cùng mẫu CourseModal: trình duyệt lo bẫy focus, Esc, trả
 * focus và `inert` cho nền; khoá cuộn qua `useScrollLock` (trên <html>, có bộ đếm). Bấm ra
 * nền thì đóng — đây là quảng cáo, không phải form đang điền dở.
 *
 * Phải mount TRƯỚC `<RegisterDialog />` trong App: nút "Đăng ký" đóng popup rồi mở form
 * trong cùng một lượt, effect chạy theo thứ tự cây (cùng lý do với popup khóa học).
 *
 * `?season=<id>` (xem thử từ dashboard) ép đúng sự kiện đó, bất kể ngày / công tắc.
 */
export function SeasonalPopup() {
  const { t } = useLanguage()
  const season = useActiveSeason()
  const ref = useRef(null)

  const id = season?.popup ? season.id : null
  // `shownId`: sự kiện đã hiện popup trong lượt tải này (đang mở hoặc đã đóng).
  const [openId, setOpenId] = useState(null)
  const [shownId, setShownId] = useState(null)
  const showing = id !== null && openId === id
  const due = id !== null && shownId !== id

  // Hẹn giờ mở. setState nằm trong callback của bộ hẹn giờ, không chạy đồng bộ trong
  // effect (luật lint `set-state-in-effect`).
  useEffect(() => {
    if (!due) return undefined
    let timer
    const attempt = () => {
      if (document.visibilityState !== 'visible' || document.querySelector('dialog[open]')) {
        timer = setTimeout(attempt, RETRY_MS)
        return
      }
      setShownId(id)
      setOpenId(id)
    }
    timer = setTimeout(attempt, OPEN_DELAY_MS)
    return () => clearTimeout(timer)
  }, [due, id])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (showing && !dialog.open) dialog.showModal()
    else if (!showing && dialog.open) dialog.close()
  }, [showing])

  useScrollLock(showing)

  const close = () => setOpenId(null)

  // Bấm ra vùng nền: click trên ::backdrop có target chính là <dialog>.
  const handleClick = (event) => {
    if (event.target === ref.current) close()
  }

  const labels = t.seasonal ?? {}
  // Nút chính: cùng bộ hành động với nút do admin tạo (form đăng ký / form / popup tự tạo / link),
  // vẽ qua ActionButton. 'none' (không có nút) và đích không còn (khối đã tắt, form đóng nhận)
  // thì ActionButton trả null. Id thống kê giữ 'seasonal-popup' như trước API 23.
  const cta = season ? (
    <ActionButton
      button={{
        id: 'cta',
        label: season.ctaLabel,
        style: 'primary',
        arrow: true,
        action: season.ctaAction,
        href: season.href,
        formId: season.formId,
        popupId: season.popupId,
      }}
      ctaId="seasonal-popup"
      source="seasonal-popup"
      size="md"
      onBefore={close}
    />
  ) : null

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={handleClick}
      aria-labelledby={TITLE_ID}
      className="w-full max-w-[min(560px,calc(100vw-32px))]"
    >
      {showing && season && (
        <div className="relative flex max-h-[calc(100dvh-48px)] flex-col overflow-hidden rounded-card-sm bg-white shadow-ambient-lift">
          <button
            type="button"
            onClick={close}
            aria-label={labels.close}
            className="absolute top-4 right-4 z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-pill bg-white text-ink shadow-ambient transition-colors duration-200 ease-[var(--ease-out-soft)] hover:bg-wash"
          >
            <CloseIcon />
          </button>

          {/* Ảnh popup do admin tải lên — thường là poster, nên `object-contain` trên nền
              pastel của sự kiện: cắt mất chữ trên poster còn tệ hơn để lề. */}
          {season.image && (
            <div className="flex shrink-0 items-center justify-center bg-wash px-6 pt-6">
              <img
                src={season.image.url}
                width={season.image.width}
                height={season.image.height}
                alt=""
                decoding="async"
                className="max-h-[min(320px,38dvh)] w-auto rounded-image-sm object-contain"
              />
            </div>
          )}

          <div className="flex flex-col items-start gap-4 overflow-y-auto px-6 py-6 md:px-8 md:py-7">
            <Pill tone="signal">{season.name}</Pill>
            <h2 id={TITLE_ID} className="text-heading-lg text-ink">
              {season.title}
            </h2>
            <p className="text-subheading text-graphite">{season.body}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-ash/60 px-6 py-4 md:px-8">
            {cta}
            <Button type="button" variant="ghost" onClick={close}>
              {labels.dismiss}
            </Button>
          </div>
        </div>
      )}
    </dialog>
  )
}

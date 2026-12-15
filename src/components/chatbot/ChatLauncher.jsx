import { useEffect, useRef, useState } from 'react'
import { FabBotMascot } from './FabBotMascot'

/**
 * Nút mở trợ lý ảo — góc dưới-TRÁI (cột phải đã có Facebook / Zalo + nút về đầu trang).
 *
 * Góc dưới-trái còn có nút tắt hạt rơi của sự kiện mùa (SeasonFall.jsx, `bottom-4 left-4`, 44px) —
 * chỉ hiện khi có sự kiện mùa có hạt rơi. Lúc đó nút này nhích lên đứng trên nó: rule
 * `body:has([data-season-fall-toggle]) .chat-launcher` ở index.css (16 + 44 + 12 = 72px). Không
 * truyền state qua lại: SeasonFall nạp `lazy` và tự quyết hiện / ẩn.
 *
 * Gây chú ý (KHI NÀO do useAttention.js quyết, chuyển động do CSS khối "FabBot" cuối index.css):
 * - `chat-launcher-enter`: bay từ dưới lên lúc tải trang (CSS có trễ sẵn, không cần state).
 * - Vòng sóng ba màu logo + động tác (`data-trick`): `key` = số thứ tự lần nhắc, đổi là phần tử
 *   mount lại và animation chạy lại từ đầu. Vòng sóng lúc nghỉ `opacity: 0` — giảm chuyển động
 *   tắt animation thì chúng tự vô hình.
 * - Chấm đỏ, bong bóng lời nhắc.
 * - Rê chuột / focus bàn phím: robot nhảy + vẫy (CSS `:hover` / `:focus-visible`), bong bóng chào
 *   hiện sau 300ms. Mắt robot nhìn theo chuột (`track`).
 *
 * Bong bóng `aria-hidden` (nhãn nút đã đủ nghĩa) nhưng bấm được bằng chuột — mở chat, như nút.
 * Không shadow (quy ước nút).
 */
const HOVER_DELAY = 300

export function ChatLauncher({ label, bubble, open, mood, buttonRef, onOpen, attention }) {
  const [hover, setHover] = useState(false)
  const hoverTimer = useRef(0)

  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  const showHover = (delay) => {
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => setHover(true), delay)
  }
  const hideHover = () => {
    window.clearTimeout(hoverTimer.current)
    setHover(false)
  }

  const text = open ? null : (attention.bubbleText ?? (hover ? bubble : null))
  const bubbleKey = attention.bubbleText ? `say-${attention.bubbleKey}` : 'hover'

  const openChat = () => {
    hideHover()
    onOpen()
  }

  return (
    // `data-attention` = số lần đã nhắc trong lượt xem này — bài thử đếm bằng nó.
    // Rê chuột nghe trên CẢ khung (nút + khe + bong bóng): nghe trên nút thì đưa chuột sang bong
    // bóng là nó biến mất trước khi kịp bấm.
    <div
      data-attention={attention.n}
      onPointerEnter={(event) => event.pointerType === 'mouse' && showHover(HOVER_DELAY)}
      onPointerLeave={hideHover}
      className="chat-launcher chat-launcher-enter fixed bottom-4 left-4 z-40 flex items-center gap-3"
    >
      <span className="relative inline-flex shrink-0">
        {attention.ring && (
          <span key={`ring-${attention.n}`} aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="chat-ring border-fablab-blue" />
            <span className="chat-ring border-ember" />
            <span className="chat-ring border-leaf" />
          </span>
        )}
        <button
          ref={buttonRef}
          type="button"
          onClick={openChat}
          onFocus={(event) => event.currentTarget.matches(':focus-visible') && showHover(0)}
          // Rời focus vì bấm sang bong bóng (chuột còn trong khung) thì giữ bong bóng để cú bấm trúng.
          onBlur={(event) => !event.currentTarget.closest('.chat-launcher')?.matches(':hover') && hideHover()}
          aria-label={label}
          title={label}
          aria-haspopup="dialog"
          data-chat-launcher
          aria-expanded={open}
          // Khung chat (từ `sm`) đè lên nút này; lúc mở thì Tab không ghé vào nút bị che.
          inert={open}
          className="chat-launcher-btn relative inline-flex size-15 shrink-0 cursor-pointer items-center justify-center rounded-pill border-2 border-fablab-blue bg-white transition-transform duration-200 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 motion-reduce:transition-none"
        >
          <span className="chat-hover inline-flex">
            <span key={`trick-${attention.n}`} className="chat-trick inline-flex" data-trick={attention.trick ?? undefined}>
              <FabBotMascot mood={open ? 'idle' : mood} size={48} track={!open} />
            </span>
          </span>
          {attention.badge && (
            <span aria-hidden="true" className="chat-badge absolute -top-0.5 -right-0.5 size-4 rounded-pill border-2 border-white bg-ember" />
          )}
        </button>
      </span>
      {text && (
        <p
          key={bubbleKey}
          aria-hidden="true"
          onClick={openChat}
          className="chat-bubble-in max-w-[13rem] cursor-pointer rounded-[18px] rounded-bl-md border border-ash bg-white px-4 py-2.5 text-caption font-medium text-ink"
        >
          {text}
        </p>
      )}
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { CloseIcon, RefreshIcon, SendIcon } from '../../assets/icons/Icons'
import { useLiveHref } from '../../hooks/useLiveHref'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useScrollLock } from '../../hooks/useScrollLock'
import { useLanguage } from '../../i18n/context'
import { answer } from '../../lib/chatbot/answer'
import { GREETING, MAX_QUESTION, clearMessages, loadMessages, messageId, saveMessages } from '../../lib/chatbot/history'
import { logQuestion } from '../../lib/chatbot/log'
import { getContentState, subscribeContent } from '../../lib/contentStore'
import { openCourseOnPage, openFacilityOnPage } from '../../lib/pageEvents'
import { track } from '../../lib/track'
import { useActions } from '../actions/ActionContext'
import { useRegister } from '../register/RegisterContext'
import { Button } from '../ui/Button'
import { RoundButton } from '../ui/RoundButton'
import { ChatLauncher } from './ChatLauncher'
import { BotMessage, ThinkingMessage, UserMessage } from './ChatMessage'
import { FabBotMascot } from './FabBotMascot'
import { useAttention } from './useAttention'

/**
 * Trợ lý ảo FabBot: nút mở + khung trò chuyện. Tra cứu OFFLINE trên chính nội dung trang
 * (lib/chatbot/) — không gọi AI, API chết vẫn trả lời bằng snapshot.
 *
 * ## Khung là `<dialog>`, hai chế độ
 *
 * - Từ `sm` (640px): khung nổi góc dưới-phải, mở bằng `show()` — KHÔNG modal, khách vẫn cuộn
 *   và bấm trang. Dialog không modal không tự đóng bằng Esc, nên tự bắt phím.
 * - Dưới `sm`: toàn màn hình, `showModal()` (bẫy focus, Esc, nền `inert`) + `useScrollLock`.
 * - Đổi bề rộng lúc đang mở thì đóng rồi mở lại đúng chế độ. Lần đóng đó bắn sự kiện `close`;
 *   `onClose` bỏ qua khi dialog đã mở lại.
 *
 * ## Nút dẫn đường và thứ tự dialog
 *
 * Ở chế độ modal, khung phải ĐÓNG trước khi trang mở popup khác:
 * - Đăng ký (`runAction` / `openEventRegister`): cùng handler với `setOpen(false)` — ChatBot
 *   mount TRƯỚC RegisterDialog trong App.jsx, effect chạy theo thứ tự cây nên khung đóng (trả
 *   focus về nút mở) rồi form mới `showModal()` (cùng lý do "Hai dialog chuyển giao…").
 * - Popup khóa học / khu vực nằm trong `<main>`, đứng TRƯỚC ChatBot, nên phát sự kiện ở
 *   `requestAnimationFrame` sau khi khung đã đóng.
 * - Từ `sm` khung không modal nên cứ để mở; popup của trang nằm ở top layer, đè lên nó.
 *
 * ## Tin nhắn
 *
 * Chỉ câu hỏi được lưu (sessionStorage, lib/chatbot/history.js); câu trả lời tính lại lúc vẽ,
 * nên đổi ngôn ngữ / admin sửa nội dung thì câu trả lời cũ theo luôn. Độ trễ "đang nghĩ"
 * 400–700ms để FabBot kịp diễn; giảm chuyển động thì trả lời ngay.
 */
/** Độ trễ "đang nghĩ" — hàm ở cấp module: chỉ gọi trong handler, không trong lúc vẽ. */
const thinkingDelay = () => 400 + Math.round(Math.random() * 300)

const TITLE_ID = 'fabbot-title'
const INPUT_ID = 'fabbot-input'
const FLOAT_CLASSES =
  'fixed top-auto right-auto left-4 bottom-4 z-[60] m-0 h-[min(640px,calc(100dvh-2rem))] w-[min(400px,calc(100vw-2rem))] max-h-none max-w-none overflow-hidden rounded-card-sm border border-ash/70 bg-white shadow-ambient-lift'
const MODAL_CLASSES = 'fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-white'

export function ChatBot() {
  const { t } = useLanguage()
  if (!t.chatbot || t.chatbot.disabled) return null
  return <FabBot />
}

function FabBot() {
  const { t, lang } = useLanguage()
  const bot = t.chatbot
  const content = useSyncExternalStore(subscribeContent, getContentState, getContentState)
  const { runAction, openForm } = useActions()
  const { openEventRegister } = useRegister()
  const isLive = useLiveHref()
  const wide = useMediaQuery('(min-width: 640px)')
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const modal = !wide

  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(loadMessages)
  const [pending, setPending] = useState(false)
  const [mood, setMood] = useState('idle')
  const [draft, setDraft] = useState('')

  const dialogRef = useRef(null)
  const launcherRef = useRef(null)
  const headingRef = useRef(null)
  const inputRef = useRef(null)
  const logRef = useRef(null)
  const timers = useRef(new Set())
  const wasOpen = useRef(false)

  useScrollLock(open && modal)
  const attention = useAttention({ open, nudges: bot.nudges, bubble: bot.bubble })

  // Hẹn giờ của độ trễ "đang nghĩ" và nét mặt — huỷ hết khi gỡ component / làm mới.
  const later = useCallback((fn, ms) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      fn()
    }, ms)
    timers.current.add(id)
  }, [])
  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id)
    timers.current.clear()
  }, [])
  useEffect(() => clearTimers, [clearTimers])

  useEffect(() => saveMessages(messages), [messages])

  // Mở / đóng dialog theo state, đúng chế độ.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!open) {
      if (dialog.open) dialog.close()
      // Dialog không modal có thể không trả focus; focus rơi về <body> thì đưa về nút mở. CHỈ
      // khi vừa đóng khung — lúc tải trang `open` cũng là false, và bản đầu đã giật focus vào
      // nút mở mỗi lần vào trang (lộ ra khi bấm bong bóng: nút mất focus làm bong bóng ẩn).
      if (wasOpen.current) {
        requestAnimationFrame(() => {
          if (document.activeElement === document.body) launcherRef.current?.focus()
        })
      }
      wasOpen.current = false
      return
    }
    wasOpen.current = true
    if (dialog.open) dialog.close()
    if (modal) dialog.showModal()
    else dialog.show()
    // Điện thoại: focus tiêu đề (không bật bàn phím ảo che nửa khung); máy tính: ô nhập.
    if (modal) headingRef.current?.focus()
    else inputRef.current?.focus()
  }, [open, modal])

  // Tin mới: cuộn khung tin (không cuộn trang) tới ĐẦU tin cuối — câu trả lời dài có thẻ thì
  // khách đọc từ đầu; tin ngắn thì trình duyệt tự kẹp về đáy.
  useEffect(() => {
    const log = logRef.current
    const last = log?.lastElementChild
    if (!open || !last) return
    log.scrollTo({ top: Math.max(0, last.offsetTop - 12), behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [open, messages.length, pending, reduceMotion])

  const openPanel = () => {
    attention.markOpened()
    setOpen(true)
    setMood('wave')
    later(() => setMood('idle'), 2800)
  }

  const closePanel = () => setOpen(false)

  const ask = (raw) => {
    const question = String(raw ?? '').trim().slice(0, MAX_QUESTION)
    if (!question || pending) return
    const now = getContentState()
    const result = answer(question, { t, vi: now.vi, en: now.en, lang })
    logQuestion(question, lang, result)
    setDraft('')
    setMessages((current) => [...current, { id: messageId(), role: 'user', q: question }])
    setPending(true)
    setMood('thinking')
    later(
      () => {
        setMessages((current) => [...current, { id: messageId(), role: 'bot', q: question }])
        setPending(false)
        setMood(result?.mood ?? 'idle')
        later(() => setMood('idle'), 2600)
      },
      reduceMotion ? 0 : thinkingDelay(),
    )
  }

  const reset = () => {
    clearTimers()
    clearMessages()
    setMessages([GREETING])
    setPending(false)
    setDraft('')
    setMood('wave')
    later(() => setMood('idle'), 2800)
    if (!modal) inputRef.current?.focus()
  }

  const scrollToAnchor = (href) => {
    const target = document.getElementById(decodeURIComponent(href.slice(1)))
    target?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  const onAction = (action) => {
    if (action.type === 'register' || action.type === 'event' || action.type === 'form') {
      track('cta_click', 'chat')
      if (modal) setOpen(false)
      if (action.type === 'event') openEventRegister(action.id, 'chat')
      else if (action.type === 'form') openForm(action.formId, 'chat', action.eventId)
      else runAction({ action: 'register', courseId: action.courseId ?? null, registerKind: action.registerKind ?? null }, 'chat')
      return
    }
    const go = () => {
      if (action.type === 'course') openCourseOnPage(action.id)
      else if (action.type === 'area') openFacilityOnPage(action.id)
      else if (action.type === 'link' && action.href?.startsWith('#')) scrollToAnchor(action.href)
    }
    if (modal) {
      setOpen(false)
      requestAnimationFrame(go)
    } else go()
  }

  // Câu trả lời tính lại theo ngôn ngữ + nội dung đang có (chỉ mục được nhớ theo bản `vi`).
  const replies = useMemo(() => {
    const map = new Map()
    for (const message of messages) {
      if (message.role === 'bot' && message.q) map.set(message.id, answer(message.q, { t, vi: content.vi, en: content.en, lang }))
    }
    return map
  }, [messages, t, content.vi, content.en, lang])

  const greeting = { text: bot.greeting, lines: [], cards: [], actions: [], more: null, answered: true }
  const lastMessage = messages.at(-1)
  const lastReply = lastMessage?.role === 'bot' ? (replies.get(lastMessage.id) ?? greeting) : null
  // Gợi ý hiện dưới lời chào, và dưới câu "chưa hiểu" để khách có lối đi tiếp.
  const showSuggestions = !pending && lastReply && (lastMessage.id === GREETING.id || lastReply.answered === false)
  const suggestions = (bot.suggestions ?? []).filter((item) => item.label)

  return (
    <>
      <ChatLauncher
        label={bot.launcherLabel}
        bubble={bot.bubble}
        open={open}
        mood={mood}
        buttonRef={launcherRef}
        onOpen={openPanel}
        attention={attention}
      />
      <dialog
        ref={dialogRef}
        aria-labelledby={TITLE_ID}
        onClose={() => {
          if (!dialogRef.current?.open) setOpen(false)
        }}
        onKeyDown={(event) => {
          // Dialog không modal không tự đóng bằng Esc (modal thì trình duyệt lo qua `cancel`).
          if (event.key === 'Escape' && !modal) {
            event.preventDefault()
            setOpen(false)
          }
        }}
        className={modal ? MODAL_CLASSES : FLOAT_CLASSES}
      >
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex shrink-0 items-center gap-3 border-b border-ash/60 px-4 py-3">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-pill bg-wash">
                <FabBotMascot mood={mood} size={50} track />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id={TITLE_ID} ref={headingRef} tabIndex={-1} className="text-subheading leading-tight text-ink focus:outline-none">
                  {bot.name}
                </h2>
                {bot.tagline && <p className="truncate text-caption text-graphite">{bot.tagline}</p>}
              </div>
              <RoundButton size="sm" label={bot.reset} onClick={reset}>
                <RefreshIcon />
              </RoundButton>
              <RoundButton size="sm" label={bot.close} onClick={closePanel}>
                <CloseIcon size={18} />
              </RoundButton>
            </div>

            <div
              ref={logRef}
              role="log"
              aria-labelledby={TITLE_ID}
              className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {messages.map((message) => {
                if (message.role === 'user') return <UserMessage key={message.id} text={message.q} you={bot.you} />
                const reply = message.q ? replies.get(message.id) : greeting
                if (!reply) return null
                return (
                  <BotMessage key={message.id} reply={reply} name={bot.name} onAction={onAction} isLive={isLive}>
                    {showSuggestions && message === lastMessage && suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {suggestions.map((item) => (
                          <Button key={item.id} type="button" size="sm" variant="signalOutline" wrap onClick={() => ask(item.label)}>
                            {item.label}
                          </Button>
                        ))}
                      </div>
                    )}
                  </BotMessage>
                )
              })}
              {pending && <ThinkingMessage label={bot.thinking} />}
            </div>

            <form
              className="flex shrink-0 items-center gap-2 border-t border-ash/60 px-3 pt-3"
              onSubmit={(event) => {
                event.preventDefault()
                ask(draft)
              }}
            >
              <label htmlFor={INPUT_ID} className="sr-only">
                {bot.placeholder}
              </label>
              <input
                id={INPUT_ID}
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={MAX_QUESTION}
                placeholder={bot.placeholder}
                autoComplete="off"
                enterKeyHint="send"
                className="min-w-0 flex-1 rounded-pill border border-ash bg-white px-4 py-2 text-body text-ink placeholder:text-steel focus:border-signal"
              />
              <RoundButton type="submit" tone="filled" size="sm" label={bot.send} disabled={!draft.trim() || pending}>
                <SendIcon />
              </RoundButton>
            </form>
            {bot.privacy && (
              <p className="shrink-0 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-[11px] leading-snug text-graphite">
                {bot.privacy}
              </p>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}

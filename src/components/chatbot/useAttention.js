import { useCallback, useEffect, useRef, useState } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery'

/**
 * Bộ điều phối "gây chú ý" của nút mở FabBot — quyết định KHI NÀO nhắc; ChatLauncher vẽ, CSS
 * (khối "FabBot" cuối index.css) lo chuyển động.
 *
 * Mức "vừa phải" người dùng chọn (2026-12-15):
 * - Lời chào (`bubble`) một lần mỗi phiên, sau 2,5 giây — tính là lần nhắc đầu.
 * - Động tác ngẫu nhiên (`TRICKS`) lần đầu ở giây 20, rồi cứ 20–30 giây; lần đầu bật chấm đỏ,
 *   chấm giữ tới khi mở chat.
 * - Khối của trang đi vào dải giữa màn hình 1,2 giây và có lời nhắc (`chatbot.nudges`) → bong
 *   bóng nói câu đó; mỗi khối một lần mỗi phiên. Khối đang tắt không có trên trang → không nhắc.
 * - Tối đa `CAP` lần mỗi lượt xem trang, hai lần cách nhau ≥ `GAP`.
 * - Ngừng hẳn khi khung đang mở, hoặc đã mở chat trong phiên (`OPENED_KEY`).
 * - Hoãn (không mất lượt) khi tab ẩn, có dialog khác đang mở, focus ở ô nhập; động tác còn
 *   hoãn khi khách vừa cuộn (đang đọc thì đừng nhảy múa bên cạnh).
 * - Giảm chuyển động: không động tác / vòng sóng (`trick`, `ring` = null / 0) — bong bóng và
 *   chấm đỏ vẫn có, đứng yên.
 *
 * Không động tác nào lặp vô hạn và có trần số lần, nên không cần nút dừng (WCAG 2.2.2).
 */
export const TRICKS = ['hop', 'spin', 'peek', 'flash', 'wave']

const BUBBLE_KEY = 'fablab-chat-bubble'
const OPENED_KEY = 'fablab-chat-opened'
const NUDGED_KEY = 'fablab-chat-nudged'
/** Khối có lời nhắc → id phần tử trên trang (footer là `#contact`). */
export const NUDGE_TARGETS = ['facilities', 'projects', 'courses', 'activities', 'team', 'contact']

const GREET_DELAY = 2500
const FIRST_TRICK = 20000
const TRICK_EVERY = 20000
const TRICK_SPREAD = 10000
const GAP = 12000
const CAP = 4
const BUBBLE_TIME = 6000
const DWELL = 1200
const SCROLL_QUIET = 800
const RETRY = 2500
/** Dải quan sát: 40% giữa màn hình — khối "đang được xem" là khối cắt dải này. */
const BAND = '-30% 0px -30% 0px'

/** Còn phải chờ bao lâu mới đủ khoảng cách `GAP` từ lần nhắc trước (0 = được nhắc). */
const remaining = (last) => Math.max(0, last + GAP - performance.now())

const pickTrick = () => TRICKS[Math.floor(Math.random() * TRICKS.length)]
const nextTrickDelay = () => TRICK_EVERY + Math.round(Math.random() * TRICK_SPREAD)

function readSession(key) {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function writeSession(key, value) {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    /* không nhớ được thì phiên sau nhắc lại — trần mỗi lượt xem vẫn giữ */
  }
}

function readNudged() {
  try {
    const list = JSON.parse(readSession(NUDGED_KEY) ?? '[]')
    return new Set(Array.isArray(list) ? list : [])
  } catch {
    return new Set()
  }
}

/** Lúc này nhắc có làm phiền không: tab ẩn, dialog khác đang mở, khách đang gõ. */
function busy() {
  if (document.hidden) return true
  if (document.querySelector('dialog[open]')) return true
  return Boolean(document.activeElement?.matches?.('input, textarea, select, [contenteditable="true"]'))
}

export function useAttention({ open, nudges, bubble }) {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [opened, setOpened] = useState(() => readSession(OPENED_KEY) === '1')
  // `n` là số thứ tự lần nhắc: ChatLauncher dùng làm `key` để animation chạy lại từ đầu.
  const [fx, setFx] = useState({ n: 0, trick: null, ring: false })
  const [say, setSay] = useState(null)
  const [badge, setBadge] = useState(false)

  const count = useRef(0)
  const lastAt = useRef(-Infinity)
  const lastScroll = useRef(0)
  const hideTimer = useRef(0)
  const live = useRef({ reduceMotion, nudges, bubble })
  useEffect(() => {
    live.current = { reduceMotion, nudges, bubble }
  })

  const active = !open && !opened

  const fire = useCallback(({ trick = null, text = null, withBadge = false }) => {
    count.current += 1
    lastAt.current = performance.now()
    const n = count.current
    const still = live.current.reduceMotion
    setFx({ n, trick: still ? null : trick, ring: !still })
    if (withBadge) setBadge(true)
    if (text) {
      setSay({ n, text })
      window.clearTimeout(hideTimer.current)
      hideTimer.current = window.setTimeout(() => setSay(null), BUBBLE_TIME)
    }
  }, [])

  useEffect(() => () => window.clearTimeout(hideTimer.current), [])

  // Khách vừa cuộn → hoãn động tác.
  useEffect(() => {
    const onScroll = () => {
      lastScroll.current = performance.now()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lời chào một lần mỗi phiên.
  useEffect(() => {
    if (!active || readSession(BUBBLE_KEY) === '1') return undefined
    let id = 0
    const tick = () => {
      const text = live.current.bubble
      if (!text) return
      if (count.current >= CAP) return
      if (busy() || remaining(lastAt.current) > 0) {
        id = window.setTimeout(tick, RETRY)
        return
      }
      writeSession(BUBBLE_KEY, '1')
      fire({ trick: 'wave', text })
    }
    id = window.setTimeout(tick, GREET_DELAY)
    return () => window.clearTimeout(id)
  }, [active, fire])

  // Động tác định kỳ.
  useEffect(() => {
    if (!active) return undefined
    let id = 0
    const tick = () => {
      if (count.current >= CAP) return
      const quiet = performance.now() - lastScroll.current >= SCROLL_QUIET
      if (busy() || !quiet || remaining(lastAt.current) > 0) {
        id = window.setTimeout(tick, Math.max(RETRY, remaining(lastAt.current)))
        return
      }
      fire({ trick: pickTrick(), withBadge: true })
      id = window.setTimeout(tick, nextTrickDelay())
    }
    id = window.setTimeout(tick, FIRST_TRICK)
    return () => window.clearTimeout(id)
  }, [active, fire])

  // Lời nhắc theo khối đang xem.
  const hasNudges = NUDGE_TARGETS.some((key) => nudges?.[key]?.trim())
  useEffect(() => {
    if (!active || !hasNudges || typeof IntersectionObserver === 'undefined') return undefined
    const dwell = new Map()
    const nudged = readNudged()
    const clear = (key) => {
      window.clearTimeout(dwell.get(key))
      dwell.delete(key)
    }
    const attempt = (key) => {
      dwell.delete(key)
      const text = live.current.nudges?.[key]?.trim()
      if (!text || nudged.has(key) || count.current >= CAP) return
      if (busy() || remaining(lastAt.current) > 0) {
        // Vẫn đang xem khối đó → thử lại khi hết khoảng cách; rời khối thì `clear` huỷ.
        dwell.set(key, window.setTimeout(() => attempt(key), Math.max(RETRY, remaining(lastAt.current))))
        return
      }
      nudged.add(key)
      writeSession(NUDGED_KEY, JSON.stringify([...nudged]))
      fire({ trick: 'wave', text })
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = entry.target.id
          if (entry.isIntersecting) {
            if (!dwell.has(key) && !nudged.has(key)) dwell.set(key, window.setTimeout(() => attempt(key), DWELL))
          } else clear(key)
        }
      },
      { rootMargin: BAND },
    )
    for (const key of NUDGE_TARGETS) {
      const element = document.getElementById(key)
      if (element) observer.observe(element)
    }
    return () => {
      observer.disconnect()
      for (const key of [...dwell.keys()]) clear(key)
    }
  }, [active, hasNudges, fire])

  /** Gọi khi khách mở khung: thôi nhắc cho hết phiên. */
  const markOpened = useCallback(() => {
    writeSession(OPENED_KEY, '1')
    writeSession(BUBBLE_KEY, '1')
    window.clearTimeout(hideTimer.current)
    setOpened(true)
    setSay(null)
    setBadge(false)
  }, [])

  return {
    n: fx.n,
    trick: active ? fx.trick : null,
    ring: active && fx.ring,
    bubbleText: active ? (say?.text ?? null) : null,
    bubbleKey: say?.n ?? 0,
    badge: badge && !opened,
    reduceMotion,
    markOpened,
  }
}

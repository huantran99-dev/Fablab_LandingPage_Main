import { useEffect, useRef } from 'react'
import { useInView } from './useInView'
import { useMediaQuery } from './useMediaQuery'

/** Kéo chuột quá ngưỡng này (px) mới tính là kéo — dưới đó vẫn là một cú bấm. */
const DRAG_THRESHOLD = 5
/** Người xem tự cuộn / vuốt / bấm ← → xong thì chờ chừng này (ms) rồi mới tự chạy tiếp. */
const RESUME_DELAY = 1800

/**
 * Dải tự trôi mà người xem vẫn LƯỚT ĐƯỢC (dải Đội ngũ, người dùng yêu cầu 2026-12-10).
 *
 * Khác `marquee-track` (CSS thuần, Partners): dải ở đây là một khung `overflow-x: auto`
 * thật, tự trôi bằng cách tăng `scrollLeft` mỗi khung hình. Nhờ vậy vuốt trên điện thoại,
 * cuộn ngang bằng touchpad, phím ← → khi khung có focus đều là cuộn GỐC của trình duyệt —
 * không phải giả lập cử chỉ. Chuột thì kéo được (trình duyệt không tự cho kéo để cuộn).
 *
 * Vòng lặp không mối nối như marquee: khung chứa danh sách LẶP HAI LẦN (component lo), và
 * vị trí luôn gói về `[0, nửa bề rộng)` — tới cuối bản sao thứ nhất là nhảy về đầu, trùng
 * khít nên mắt không thấy. Lề giữa các thẻ phải nằm trên từng thẻ, không dùng `gap` (xem
 * CLAUDE.md, mục Marquee).
 *
 * Đứng yên khi: rê chuột vào (để đọc popup), đang kéo, focus BÀN PHÍM bên trong, `paused`
 * từ ngoài, dải ra khỏi khung nhìn, và `RESUME_DELAY` sau mỗi lần người xem tự cuộn. Giảm
 * chuyển động (đọc SỐNG): không tự trôi — dải vẫn cuộn tay được, nên không thẻ nào khuất hẳn.
 *
 * Vị trí giữ ở `pos` (số thực) chứ không đọc lại `scrollLeft`: trình duyệt làm tròn
 * `scrollLeft` về điểm ảnh, tốc độ ~1px/khung hình mà cộng dồn trên số đã làm tròn thì có
 * khung đứng, có khung nhảy. `scrollLeft` lệch khỏi giá trị mình vừa ghi = người xem vừa tự
 * cuộn → nhận vị trí đó.
 *
 * @param {{ secondsPerCopy: number, direction?: 1 | -1, paused?: boolean }} options
 *   `secondsPerCopy`: số giây trôi hết MỘT bản sao (cùng nghĩa `--marquee-duration` cũ).
 */
export function useAutoScroll({ secondsPerCopy, direction = 1, paused = false }) {
  const ref = useRef(null)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const inView = useInView(ref, { once: false, threshold: 0 })
  const state = useRef({
    pos: null,
    lastSet: null,
    resumeAt: 0,
    hovered: false,
    focused: false,
    drag: null,
    swallowClick: false,
  })

  const halfOf = (el) => el.scrollWidth / 2
  const userMoved = (el) => state.current.lastSet !== null && Math.abs(el.scrollLeft - state.current.lastSet) > 1.5

  // Dải chạy ngược chiều bắt đầu từ giữa, để có chỗ lùi ngay từ khung hình đầu.
  useEffect(() => {
    const el = ref.current
    if (!el || state.current.pos !== null) return
    const start = direction < 0 ? halfOf(el) / 2 : 0
    el.scrollLeft = start
    state.current.pos = start
    state.current.lastSet = el.scrollLeft
  }, [direction])

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || !inView || paused) return
    const st = state.current
    let frame = 0
    let last = performance.now()

    const tick = (now) => {
      const dt = Math.min(now - last, 64) / 1000
      last = now
      const half = halfOf(el)
      if (userMoved(el)) st.pos = el.scrollLeft
      const active = !st.hovered && !st.focused && !st.drag && now >= st.resumeAt && half > 0
      if (active) {
        let pos = (st.pos ?? el.scrollLeft) + (direction * half * dt) / secondsPerCopy
        if (pos >= half) pos -= half
        else if (pos < 0) pos += half
        st.pos = pos
        el.scrollLeft = pos
        st.lastSet = el.scrollLeft
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced, inView, paused, direction, secondsPerCopy])

  /** Kéo bằng chuột: không pointer capture (để cú bấm vẫn rơi đúng thẻ), nghe ở `window`. */
  const startDrag = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    const el = ref.current
    const st = state.current
    st.drag = { x: event.clientX, start: el.scrollLeft, moved: false }

    const move = (moveEvent) => {
      const drag = st.drag
      if (!drag) return
      const dx = moveEvent.clientX - drag.x
      if (!drag.moved && Math.abs(dx) < DRAG_THRESHOLD) return
      drag.moved = true
      const half = halfOf(el)
      let target = drag.start - dx
      // Gói vòng ngay trong lúc kéo: kéo mãi về một phía cũng không chạm mép.
      while (half > 0 && target < 0) {
        target += half
        drag.start += half
      }
      while (half > 0 && target >= half) {
        target -= half
        drag.start -= half
      }
      el.scrollLeft = target
      st.pos = target
      st.lastSet = el.scrollLeft
    }
    const end = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      if (st.drag?.moved) st.swallowClick = true
      st.drag = null
      st.resumeAt = performance.now() + RESUME_DELAY
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  const viewportProps = {
    ref,
    onPointerDown: startDrag,
    onPointerEnter: (event) => {
      if (event.pointerType === 'mouse') state.current.hovered = true
    },
    onPointerLeave: () => {
      state.current.hovered = false
    },
    // Vuốt, touchpad, phím, quán tính sau khi vuốt: mọi lần cuộn không phải do mình ghi.
    onScroll: (event) => {
      if (userMoved(event.currentTarget)) state.current.resumeAt = performance.now() + RESUME_DELAY
    },
    onFocus: (event) => {
      if (event.target.matches(':focus-visible')) state.current.focused = true
    },
    onBlur: (event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) state.current.focused = false
    },
    // Kéo xong thì nuốt cú click đi kèm, kẻo nhả chuột trên một thẻ là mở popup của nó.
    onClickCapture: (event) => {
      if (state.current.swallowClick) {
        event.stopPropagation()
        event.preventDefault()
        state.current.swallowClick = false
      }
    },
  }

  /**
   * Nút ← →: cuộn đúng một thẻ. Gói vị trí TRƯỚC khi cuộn mượt, để lùi từ đầu dải hay tiến
   * từ cuối bản sao thứ nhất đều còn chỗ.
   */
  const step = (dir) => {
    const el = ref.current
    if (!el) return
    const card = el.querySelector('[data-scroll-item]')
    const width = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(card).marginRight || '0') : el.clientWidth / 2
    const half = halfOf(el)
    if (dir < 0 && el.scrollLeft < width) el.scrollLeft += half
    else if (dir > 0 && el.scrollLeft >= half) el.scrollLeft -= half
    state.current.resumeAt = performance.now() + RESUME_DELAY
    el.scrollBy({ left: dir * width, behavior: reduced ? 'auto' : 'smooth' })
  }

  return { viewportProps, step }
}

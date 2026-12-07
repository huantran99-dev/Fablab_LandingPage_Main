import { useEffect, useState } from 'react'
import { ArrowUpIcon } from '../assets/icons/Icons'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useT } from '../i18n/context'

/**
 * Nút về đầu trang, góc dưới-phải (người dùng yêu cầu 2026-12-07). Đối xứng với nút tắt hạt
 * rơi của sự kiện mùa ở góc dưới-trái (SeasonFall.jsx): cùng cỡ, cùng nền trắng mờ + viền —
 * nền trắng nên vẫn thấy rõ khi nằm trên footer xanh. KHÔNG shadow (quy ước nút).
 *
 * - Chỉ hiện sau khi cuộn quá ~một màn hình. Lúc ẩn: `inert` để Tab không ghé vào.
 * - Bấm: cuộn về đầu (giảm chuyển động thì nhảy thẳng, đọc SỐNG qua `useMediaQuery`), rồi
 *   đưa focus về logo navbar — không về `#top`, vì admin có thể tắt khối Hero.
 * - Nhãn `nav.backToTop` (migration 029). Vắng (khôi phục bản lịch sử cũ) thì không vẽ:
 *   nút chỉ có icon mà không có nhãn là nút câm với trình đọc màn hình.
 */
export function BackToTop() {
  const t = useT()
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [shown, setShown] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setShown(window.scrollY > window.innerHeight)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const label = t.nav.backToTop
  if (!label) return null

  return (
    <button
      type="button"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
        document.querySelector('header a[href="#top"]')?.focus({ preventScroll: true })
      }}
      aria-label={label}
      title={label}
      inert={!shown}
      data-shown={shown}
      className="fixed right-4 bottom-4 z-40 inline-flex size-11 translate-y-3 cursor-pointer items-center justify-center rounded-pill border border-ash bg-white/90 text-ink opacity-0 backdrop-blur-sm transition-[opacity,translate,border-color] duration-200 ease-[var(--ease-out-soft)] pointer-events-none hover:border-ink data-[shown=true]:pointer-events-auto data-[shown=true]:translate-y-0 data-[shown=true]:opacity-100 motion-reduce:transition-none"
    >
      <ArrowUpIcon size={20} />
    </button>
  )
}

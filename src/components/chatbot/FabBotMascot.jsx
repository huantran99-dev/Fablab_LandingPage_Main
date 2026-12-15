import { useEffect, useRef } from 'react'

/**
 * FabBot — robot của trợ lý ảo, vẽ bằng SVG (không ảnh, không thư viện).
 *
 * Màu lấy từ token của trang (`--color-fablab-blue`, `--color-ember`, `--color-leaf`, `--color-navy`)
 * nên mùa lễ đổi màu thì robot đổi theo, y như nút và icon. Mắt LED dùng `mint` (cố định).
 *
 * `mood` chỉ đổi attribute `data-mood`; toàn bộ chuyển động do CSS lo (cuối index.css, khối
 * "FabBot"): `idle` lơ lửng + chớp mắt · `wave` vẫy tay · `thinking` ăng-ten nhấp nháy, mắt liếc
 * lên · `happy` mắt cười, nhún nhảy · `confused` nghiêng đầu, hiện dấu "?".
 *
 * `track`: mắt nhìn theo con trỏ CHUỘT (không theo chạm), ghi biến CSS `--look-x/-y` thẳng lên
 * phần tử trong rAF — không state, không vẽ lại. Tắt khi giảm chuyển động.
 *
 * Trang trí thuần (`aria-hidden`): tên và trạng thái của trợ lý đã có ở chữ bên cạnh.
 */
export function FabBotMascot({ mood = 'idle', size = 56, track = false, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const svg = ref.current
    if (!track || !svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let frame = 0
    let last = null
    const update = () => {
      frame = 0
      if (!last) return
      const box = svg.getBoundingClientRect()
      const dx = last.x - (box.left + box.width / 2)
      const dy = last.y - (box.top + box.height / 2)
      const clamp = (value) => Math.max(-1, Math.min(1, value))
      svg.style.setProperty('--look-x', clamp(dx / 240).toFixed(2))
      svg.style.setProperty('--look-y', clamp(dy / 240).toFixed(2))
    }
    const onMove = (event) => {
      if (event.pointerType !== 'mouse') return
      last = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (frame) cancelAnimationFrame(frame)
      svg.style.removeProperty('--look-x')
      svg.style.removeProperty('--look-y')
    }
  }, [track])

  return (
    <svg
      ref={ref}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={`fabbot ${className}`}
      data-mood={mood}
    >
      <g className="fabbot-float">
        <g className="fabbot-head">
          {/* Ăng-ten: bóng đèn đỏ nhấp nháy khi đang "nghĩ". */}
          <line x1="60" y1="25" x2="60" y2="13" stroke="var(--color-navy)" strokeWidth="3" strokeLinecap="round" />
          <circle className="fabbot-antenna" cx="60" cy="9" r="5.5" fill="var(--color-ember)" />
          {/* Tai: hai màu còn lại của logo. */}
          <rect x="13" y="42" width="11" height="22" rx="5.5" fill="var(--color-leaf)" />
          <rect x="96" y="42" width="11" height="22" rx="5.5" fill="var(--color-ember)" />
          {/* Đầu + màn hình mặt. */}
          <rect x="20" y="24" width="80" height="60" rx="26" fill="#ffffff" stroke="var(--color-fablab-blue)" strokeWidth="4" />
          <rect x="30" y="34" width="60" height="40" rx="18" fill="var(--color-navy)" />
          <g className="fabbot-eyes">
            <g className="fabbot-eyes-open" fill="var(--color-mint)">
              <ellipse cx="47" cy="52" rx="6" ry="7.5" />
              <ellipse cx="73" cy="52" rx="6" ry="7.5" />
            </g>
            <g className="fabbot-eyes-happy" fill="none" stroke="var(--color-mint)" strokeWidth="3.5" strokeLinecap="round">
              <path d="M41 54 Q47 46 53 54" />
              <path d="M67 54 Q73 46 79 54" />
            </g>
          </g>
          <path className="fabbot-mouth" d="M54 64 Q60 68 66 64" fill="none" stroke="var(--color-mint)" strokeWidth="3" strokeLinecap="round" />
          <path className="fabbot-mouth-happy" d="M51 62 Q60 72 69 62" fill="none" stroke="var(--color-mint)" strokeWidth="3" strokeLinecap="round" />
          <text className="fabbot-question" x="104" y="26" fontSize="22" fontWeight="700" fill="var(--color-ember)">
            ?
          </text>
        </g>
        {/* Cổ, thân, bảng đèn ba màu (`fabbot-light` nháy lần lượt trong động tác `flash`). */}
        <rect x="52" y="82" width="16" height="7" rx="2" fill="var(--color-navy)" />
        <rect x="34" y="88" width="52" height="26" rx="12" fill="var(--color-fablab-blue)" />
        <circle className="fabbot-light" cx="49" cy="101" r="3.5" fill="var(--color-ember)" />
        <circle className="fabbot-light" cx="60" cy="101" r="3.5" fill="var(--color-leaf)" />
        <circle className="fabbot-light" cx="71" cy="101" r="3.5" fill="#ffffff" />
        {/* Tay trái thả xuôi; tay phải là tay vẫy (xoay quanh vai). */}
        <path d="M35 96 Q25 101 25 110" fill="none" stroke="var(--color-fablab-blue)" strokeWidth="6" strokeLinecap="round" />
        <g className="fabbot-arm">
          <path d="M85 96 Q96 92 98 82" fill="none" stroke="var(--color-fablab-blue)" strokeWidth="6" strokeLinecap="round" />
          <circle cx="98" cy="79" r="5" fill="var(--color-fablab-blue)" />
        </g>
      </g>
    </svg>
  )
}

/**
 * Nút tròn chỉ có icon — điều hướng trái/phải của các carousel, nút đóng / làm mới / gửi của
 * khung trợ lý ảo.
 *
 * Không đi qua `Button.jsx` vì đây là nút biểu tượng cỡ cố định, không nhận chữ; nhưng vẫn giữ
 * đúng quy ước của hệ: bo tròn hoàn toàn và KHÔNG có shadow.
 *
 * - `size`: `md` (48px, mặc định — carousel) | `sm` (40px — đầu khung chat, ô nhập).
 * - `tone`: `outline` (nền trắng viền xám, mặc định) | `filled` (nền signal, chữ `on-signal` —
 *   nút gửi). Lúc `disabled` thì mờ đi, con trỏ thường.
 */
const SIZES = { md: 'size-12', sm: 'size-10' }

const TONES = {
  outline: 'border border-ash bg-white text-ink enabled:hover:border-ink',
  filled: 'bg-signal text-on-signal enabled:hover:bg-signal-hover enabled:active:bg-signal-active',
}

export function RoundButton({ label, onClick, children, size = 'md', tone = 'outline', type = 'button', disabled = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={label}
      title={size === 'sm' ? label : undefined}
      disabled={disabled}
      className={`inline-flex ${SIZES[size] ?? SIZES.md} shrink-0 cursor-pointer items-center justify-center rounded-pill transition-colors duration-200 ease-[var(--ease-out-soft)] disabled:cursor-default disabled:opacity-40 ${TONES[tone] ?? TONES.outline}`}
    >
      {children}
    </button>
  )
}

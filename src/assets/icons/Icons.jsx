/**
 * Icon dùng chung: ba trụ cột, các khu vực thiết bị và các icon giao diện
 * (mũi tên, hamburger, đóng). Cùng khung 24×24 và nét 1.6 như CourseIcons để
 * toàn trang nhất quán một ngôn ngữ đồ họa.
 */

function Svg({ children, className, size = 28, strokeWidth = 1.6 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/* --- Ba trụ cột --------------------------------------------------------- */
const PILLAR_PATHS = {
  education: (
    <>
      <path d="M2.5 8.5L12 4l9.5 4.5L12 13z" />
      <path d="M6.5 10.6v4.9c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.9" />
      <path d="M21.5 8.5v6" />
    </>
  ),
  research: (
    <>
      <path d="M9.5 3v6.3L4.6 17.9A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-3.1L14.5 9.3V3" />
      <path d="M8 3h8" />
      <path d="M7.2 15.5h9.6" />
    </>
  ),
  entrepreneurship: (
    <>
      <path d="M12 2.6c3 2.5 4.6 5.7 4.6 9.4L14 15.2h-4L7.4 12c0-3.7 1.6-6.9 4.6-9.4z" />
      <circle cx="12" cy="10" r="1.8" />
      <path d="M9.6 15.6c-1.6 1.5-2.2 3.5-2.2 5.8 2-.4 3.6-1.2 4.6-2.4M14.4 15.6c1.6 1.5 2.2 3.5 2.2 5.8-2-.4-3.6-1.2-4.6-2.4" />
    </>
  ),
}

/**
 * Id thật sự có hình.
 *
 * Component phải biết điều này TRƯỚC khi dựng huy hiệu: `PillarIcon` cho id lạ
 * chỉ trả về `<svg>` rỗng, mà huy hiệu là một vòng tròn nền trắng bọc ngoài — nên
 * kết quả là một chấm tròn trống trơn chứ không phải không có gì.
 */
export const PILLAR_ICON_IDS = new Set(Object.keys(PILLAR_PATHS))

export function PillarIcon({ id, className = '', size = 32 }) {
  return (
    <Svg className={className} size={size}>
      {PILLAR_PATHS[id] ?? null}
    </Svg>
  )
}

/* --- Thiết bị ----------------------------------------------------------- */
const FACILITY_PATHS = {
  'printer-3d': (
    <>
      <path d="M3.5 3.5v13.5M20.5 3.5v13.5" />
      <path d="M3.5 7h17" />
      <path d="M12 7v2.8" />
      <path d="M8.5 17l3.5-5.6L15.5 17z" />
      <path d="M2.5 20.5h19" />
    </>
  ),
  // Khu xưởng (CNC, phay, tiện, cưa, cắt laser): giữ hình máy phay của ô "Máy CNC" cũ.
  workshop: (
    <>
      <rect x="4" y="3" width="16" height="5.5" rx="1.5" />
      <path d="M12 8.5v3" />
      <path d="M10.2 11.5h3.6L12 15z" />
      <rect x="2.5" y="17" width="19" height="4" rx="1.5" />
    </>
  ),
  study: (
    <>
      <path d="M12 6.5C10.3 5.2 7.6 4.6 3.5 4.8v13.4c4.1-.2 6.8.4 8.5 1.7 1.7-1.3 4.4-1.9 8.5-1.7V4.8c-4.1-.2-6.8.4-8.5 1.7z" />
      <path d="M12 6.5v13.4" />
    </>
  ),
  'stem-showcase': (
    <>
      <ellipse cx="12" cy="8.2" rx="6.5" ry="2.4" />
      <ellipse cx="12" cy="8.2" rx="6.5" ry="2.4" transform="rotate(60 12 8.2)" />
      <ellipse cx="12" cy="8.2" rx="6.5" ry="2.4" transform="rotate(-60 12 8.2)" />
      <path d="M7.5 17.5h9l1.2 3H6.3z" />
    </>
  ),
  'stem-classroom': (
    <>
      <rect x="3" y="3.5" width="18" height="11.5" rx="1.5" />
      <path d="M7 8h7M7 11h4.5" />
      <path d="M8 15l-2 5.5M16 15l2 5.5M12 15v5.5" />
    </>
  ),
  'electronics-lab': (
    <>
      <rect x="2.5" y="10" width="12.5" height="10.5" rx="2" />
      <circle cx="6.6" cy="14" r=".9" />
      <circle cx="10.9" cy="14" r=".9" />
      <circle cx="6.6" cy="17.2" r=".9" />
      <circle cx="10.9" cy="17.2" r=".9" />
      <path d="M15.6 9.4l3.4-3.4" />
      <path d="M18.6 3.2l2.5 2.5-2 2-2.5-2.5z" />
    </>
  ),
}

/** Xem ghi chú ở `PILLAR_ICON_IDS` — cùng lý do. */
export const FACILITY_ICON_IDS = new Set(Object.keys(FACILITY_PATHS))

export function FacilityIcon({ id, className = '', size = 32 }) {
  return (
    <Svg className={className} size={size}>
      {FACILITY_PATHS[id] ?? null}
    </Svg>
  )
}

/* --- Icon giao diện ----------------------------------------------------- */
export function ArrowRightIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M4.5 12h15M13.5 6l6 6-6 6" />
    </Svg>
  )
}

export function ArrowLeftIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M19.5 12h-15M10.5 6l-6 6 6 6" />
    </Svg>
  )
}

export function ArrowUpIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M12 19.5v-15M6 10.5l6-6 6 6" />
    </Svg>
  )
}

export function PauseIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M8.5 5.5v13M15.5 5.5v13" />
    </Svg>
  )
}

export function PlayIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M7.5 5.2v13.6L18.5 12z" />
    </Svg>
  )
}

export function ChevronDownIcon({ className = '', size = 16 }) {
  return (
    <Svg className={className} size={size} strokeWidth={2}>
      <path d="M6 9.5l6 6 6-6" />
    </Svg>
  )
}

export function MenuIcon({ className = '', size = 22 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M3.5 7h17M3.5 12h17M3.5 17h17" />
    </Svg>
  )
}

export function CloseIcon({ className = '', size = 22 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  )
}

/** Làm mới cuộc trò chuyện (trợ lý ảo): mũi tên vòng. */
export function RefreshIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M20 11a8 8 0 1 0-2.3 5.7" />
      <path d="M20 4v7h-7" />
    </Svg>
  )
}

/** Gửi tin nhắn (trợ lý ảo): máy bay giấy. */
export function SendIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M21 3L10 14" />
      <path d="M21 3l-7 18-4-7-7-4 18-7z" />
    </Svg>
  )
}

/** Dấu cộng của accordion — xoay 45° thành dấu nhân khi mở. */
export function PlusIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={2}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  )
}

export function CheckIcon({ className = '', size = 22 }) {
  return (
    <Svg className={className} size={size} strokeWidth={2}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  )
}

/* Ba icon của dòng thông tin trên thẻ sự kiện: giờ · địa điểm · chi phí. */
export function ClockIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  )
}

export function MapPinIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0C18.5 15.4 12 21 12 21z" />
      <circle cx="12" cy="10" r="2.3" />
    </Svg>
  )
}

/* Hai icon của hàng liên hệ ở footer (cùng MapPinIcon). */
export function PhoneIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 006.6 6.6l1.3-2 4 1.4v2.6a2 2 0 01-2.2 2A16.5 16.5 0 014.6 5.7a2 2 0 012-2.2z" />
    </Svg>
  )
}

export function MailIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
      <path d="M4 6.5l8 6 8-6" />
    </Svg>
  )
}

export function TicketIcon({ className = '', size = 18 }) {
  return (
    <Svg className={className} size={size} strokeWidth={1.8}>
      <path d="M3.5 7.5A1.5 1.5 0 015 6h14a1.5 1.5 0 011.5 1.5v2a2.5 2.5 0 000 5v2A1.5 1.5 0 0119 18H5a1.5 1.5 0 01-1.5-1.5v-2a2.5 2.5 0 000-5z" />
      <path d="M14.5 6.5v2M14.5 11v2M14.5 15.5v2" />
    </Svg>
  )
}

export function QuoteIcon({ className = '', size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.2 5.5c-3.4 1.4-5.7 4.5-5.7 8.3 0 2.9 1.8 4.7 4.1 4.7 2.1 0 3.7-1.6 3.7-3.6 0-2-1.4-3.4-3.3-3.4-.4 0-.8.1-1 .2.5-1.8 2-3.3 3.8-4.1zm10.3 0c-3.4 1.4-5.7 4.5-5.7 8.3 0 2.9 1.8 4.7 4.1 4.7 2.1 0 3.7-1.6 3.7-3.6 0-2-1.4-3.4-3.3-3.4-.4 0-.8.1-1 .2.5-1.8 2-3.3 3.8-4.1z" />
    </svg>
  )
}

/* --- Mạng xã hội (nút nổi góc phải, SocialFloat.jsx) -------------------- */
// Tô đặc, không nét: hai mark này đứng trắng trên nền màu thương hiệu.
export function FacebookIcon({ className = '', size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.6 21.5v-7.9h2.7l.4-3.1h-3.1V8.5c0-.9.3-1.5 1.6-1.5h1.7V4.2c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.2H7.6v3.1h2.7v7.9z" />
    </svg>
  )
}

// Chữ "Zalo" trắng đậm — kiểu nút Zalo quen thuộc trên web Việt. Chữ vẽ bằng font của trang
// (Montserrat), nên khung 24 vừa đúng bốn ký tự ở cỡ 8.6.
export function ZaloIcon({ className = '', size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <text
        x="12"
        y="15.2"
        textAnchor="middle"
        fontSize="8.6"
        fontWeight="800"
        letterSpacing="-0.2"
        fontFamily="inherit"
      >
        Zalo
      </text>
    </svg>
  )
}

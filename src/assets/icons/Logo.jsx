import logoMark from '../images/logo-mark.png'
import logoFull from '../images/fablab-logo.png'
import logoWhite from '../images/fablab-logo-white.png'
import eiuLogo from '../images/eiu-logo.png'
import eiuLogoFull from '../images/eiu-logo-footer.png'

/**
 * Logo FabLab EIU — mark là ảnh thật lấy từ `Logo-Fablab.png` của trường
 * (xem ghi chú trong assets/images/index.js), không còn là SVG tự vẽ.
 *
 * Không lazy-load: logo nằm trên navbar, tức luôn ở màn hình đầu.
 *
 * **Import THẲNG file, không qua `images/index.js`.** Module đó import cả 60 ảnh,
 * nên chỉ cần chạm vào nó là Rollup phải phát ra toàn bộ 4,1 MB vào `dist/assets/`
 * — kể cả khi nội dung đã chuyển sang lấy ảnh từ máy chủ. Logo ở đây (FabLab và
 * EIU) là những chỗ duy nhất còn dùng ảnh đóng gói, và cố ý giữ vậy: chúng nằm trên
 * navbar ở mọi lượt truy cập, không nên phụ thuộc một vòng gọi mạng.
 */
export function LogoMark({ className = '', size = 36 }) {
  return (
    <img
      src={logoMark}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`block shrink-0 ${className}`}
    />
  )
}

/**
 * Logo FabLab NGUYÊN BẢN (mark tròn ở trên, chữ "EIU FABLAB" ở dưới), không ghép thêm
 * chữ gõ, không đổi màu (người dùng chọn, 2026-12-07, sau góp ý QA "rà soát logo FabLab").
 *
 * `fablab-logo.png` (203×240) thu từ file 1560×1838 của FabLab — cùng thiết kế, cùng tỷ
 * lệ với `Logo-Fablab.png` 100×118 (file đó vẫn còn cho seed / `images/index.js`). Cần bản
 * lớn vì footer đặt logo cao tới 120px; ở header (52px) thì thành nét hơn trên màn 2×.
 *
 * Không có chữ hiển thị, nên `alt` mang tên + dòng phụ (`nav.brandTagline`) cho trình
 * đọc màn hình.
 *
 * - `color` (header): bản màu, cho nền sáng.
 * - `white` (footer): hình trắng + chữ trắng (người dùng chọn 2026-12-07), đặt thẳng lên nền
 *   tối. `fablab-logo-white.png` sinh từ bản màu: tô trắng mọi điểm ảnh, GIỮ kênh alpha —
 *   các lỗ trong mark vốn trong suốt nên vẫn khoét đúng chỗ. Đổi bản màu thì sinh lại.
 */
export function Logo({ tagline, variant = 'color', className = '' }) {
  return (
    <img
      src={variant === 'white' ? logoWhite : logoFull}
      width={203}
      height={240}
      alt={tagline ? `EIU FabLab — ${tagline}` : 'EIU FabLab'}
      decoding="async"
      className={`block w-auto shrink-0 ${className}`}
    />
  )
}

/** Tên chính thức in trên logo — đã là song ngữ nên không đi qua `useT()`. */
const EIU_NAME = 'Trường Đại học Quốc tế Miền Đông — Eastern International University'

/**
 * Logo Trường Đại học Quốc tế Miền Đông — file của chính eiu.edu.vn, không tự vẽ, không
 * đổi màu, không kéo giãn (guideline trang 10): chỉ đặt `height`, bề rộng theo tỷ lệ.
 *
 * - `color` (header): bản rút gọn "≡EIU" chữ XANH đúng như header eiu.edu.vn
 *   (`cropped-EIU-LOGO-1-1.png`, người dùng chọn 2026-12-07). File gốc sau khi cắt viền
 *   chỉ 217×63 — giữ nguyên cỡ, không phóng. Tối thiểu 100px ngang (guideline trang 5):
 *   cao 32px là ~110px.
 * - `full` (footer): bản đứng ĐẦY ĐỦ tên trường, chữ vàng / kem, đúng như footer
 *   eiu.edu.vn (`image-697-min.png`), cho nền tối. Bản đầy đủ tối thiểu 150px ngang: cao
 *   128px là ~159px.
 */
export function EiuLogo({ variant = 'color', className = '' }) {
  const full = variant === 'full'
  return (
    <img
      src={full ? eiuLogoFull : eiuLogo}
      width={full ? 398 : 217}
      height={full ? 320 : 63}
      alt={EIU_NAME}
      decoding="async"
      className={`block w-auto shrink-0 ${className}`}
    />
  )
}

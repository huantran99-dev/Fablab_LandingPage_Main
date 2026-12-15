import { FacebookIcon, ZaloIcon } from '../assets/icons/Icons'
import { useT } from '../i18n/context'
import { floatChannels } from '../lib/social'

/**
 * Nút Facebook / Zalo nổi ở góc phải (người dùng yêu cầu 2026-12-10).
 *
 * - Dữ liệu là `footer.social.items` — CÙNG danh sách với cột "Kết nối" ở footer, admin sửa ở
 *   "Chân trang › Kênh mạng xã hội". Chỉ kênh có id trong `CHANNELS` mới thành nút nổi (kênh
 *   khác như "Website EIU" chỉ nằm ở footer); link còn là `#` thì bỏ.
 * - Đứng ngay TRÊN nút về đầu trang (BackToTop: `bottom-4`, cao 44px) với khe 12px. Vị trí cố
 *   định — không nhảy khi nút về đầu trang hiện / ẩn.
 * - Nút mở trợ lý ảo (ChatLauncher.jsx) nằm ở góc dưới-TRÁI, không phụ thuộc cột này.
 * - Màu là màu THƯƠNG HIỆU của Facebook / Zalo, không phải token của trang, nên cố ý không
 *   đổi theo sự kiện mùa. Viền trắng để vẫn tách nền khi đè lên footer xanh. Không shadow
 *   (quy ước nút của hệ "Loom").
 */
const CHANNELS = {
  facebook: { Icon: FacebookIcon, className: 'bg-[#1877f2]' },
  zalo: { Icon: ZaloIcon, className: 'bg-[#0068ff]' },
}

export function SocialFloat() {
  const t = useT()
  // Danh sách id nổi ở lib/social.js phải trùng khoá của `CHANNELS` (thêm kênh: thêm cả hai).
  const items = floatChannels(t).filter((item) => CHANNELS[item.id])
  if (items.length === 0) return null

  return (
    <ul className="fixed right-4 bottom-[4.5rem] z-40 flex flex-col gap-3">
      {items.map((item) => {
        const { Icon, className } = CHANNELS[item.id]
        return (
          <li key={item.id}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              title={item.label}
              className={`inline-flex size-11 items-center justify-center rounded-pill border-2 border-white text-white transition-transform duration-200 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 motion-reduce:transition-none ${className}`}
            >
              <Icon />
            </a>
          </li>
        )
      })}
    </ul>
  )
}

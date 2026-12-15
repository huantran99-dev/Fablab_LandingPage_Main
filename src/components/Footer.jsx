import { MailIcon, MapPinIcon, PhoneIcon } from '../assets/icons/Icons'
import { EiuLogo, Logo } from '../assets/icons/Logo'
import { useLiveHref } from '../hooks/useLiveHref'
import { useT } from '../i18n/context'
import { RevealGroup } from './ui/Reveal'

/**
 * Footer theo kiểu eiu.edu.vn (góp ý QA 2026-12-07: "đồng bộ với website EIU"), đo trên
 * trang của trường: nền xanh EIU #133F68, logo trường bản đứng đầy đủ vàng / kem
 * (`image-697-min.png` của trang trường) ở cột trái, các cột link
 * chữ Crimson Text 17px màu kem #DED1BE, hàng dưới cùng là địa chỉ / điện thoại chữ trắng.
 *
 * Chỉ mượn BỐ CỤC và KIỂU. Nội dung vẫn là của FabLab, lấy từ database (`footer.*`) như
 * cũ — không chép link Moodle / Intranet… của trường, và không thêm khoá nội dung mới.
 *
 * Nền tối nên vòng focus đổi sang màu kem: vòng mặc định dùng `signal`, mà signal giờ
 * chính là xanh EIU — trùng nền, vô hình.
 *
 * Màu EIU chỉ là màu NGÀY THƯỜNG: khi có lễ hội, SeasonTheme ghi đè `eiu-blue` (bằng màu
 * khối tối) và `eiu-cream` (bằng màu nền nhạt), nên footer đổi theo như mọi section. Đừng
 * viết mã màu cố định vào đây — chỗ đó sẽ đứng nguyên giữa trang Tết. Hai logo là ảnh nên
 * không đổi (vàng / kem của logo EIU vẫn đọc được trên nền đỏ Tết, tím Halloween).
 */
const LINK =
  'font-serif text-[17px] text-eiu-cream transition-colors duration-200 hover:text-white focus-visible:outline-eiu-cream'
const HEADING = 'font-serif text-[17px] font-semibold text-white'
const CONTACT_LINK =
  'inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-200 hover:text-eiu-cream focus-visible:outline-eiu-cream'

/** Một số điện thoại trong chuỗi: chữ dẫn tuỳ chọn ("Hotline:") + số. */
const PHONE_NUMBER = /^(.*?)([+(]?\d[\d\s().-]*\d)\s*$/

/**
 * Tách ô điện thoại thành từng số để MỖI số một link `tel:` (từ 2026-12-10 ô ghi "Hotline:
 * 0945 728 800 | 0274 222 1191" — một link cho cả chuỗi thì quay ra số ghép 21 chữ số).
 * Ngăn cách bằng `|`; chữ đứng trước số đầu tiên ("Hotline:") giữ làm chữ thường. Đoạn không
 * đọc ra số thì giữ nguyên làm chữ. `\s` của JS khớp cả U+00A0 mà tieLastWords chèn vào.
 */
function phoneParts(value) {
  return value.split('|').map((segment) => {
    const match = segment.trim().match(PHONE_NUMBER)
    if (!match) return { prefix: segment.trim(), number: null }
    return { prefix: match[1].trim(), number: match[2].trim() }
  })
}

export function Footer() {
  const t = useT()
  const year = new Date().getFullYear()
  // Link trỏ vào khối admin đã tắt thì bỏ; cột không còn link nào thì không vẽ.
  const isLive = useLiveHref()
  const columns = t.footer.columns
    .map((column) => ({ ...column, links: column.links.filter((link) => isLive(link.href)) }))
    .filter((column) => column.links.length > 0)
  const social = t.footer.social
  const contact = t.footer.contact

  return (
    // `pb-24`: chừa chỗ cho nút nổi ở góc dưới (về đầu trang bên phải, cao 44px; nút mở trợ
    // lý ảo bên trái, cao 60px — cả hai cách đáy 16px). `pb-10` cũ thì cuộn hết trang nút về đầu
    // trang che mất đuôi dòng bản quyền (đã đo ở 1280px). Có nút tắt hạt rơi của sự kiện mùa thì
    // trợ lý ảo nhích lên đứng trên nó và đáy footer nới thêm — rule `:has()` ở index.css.
    <footer id="contact" className="bg-eiu-blue pt-16 pb-24 text-eiu-cream">
      <div className="container-page">
        <RevealGroup className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          {/* Hai logo NẰM NGANG HÀNG (người dùng chọn 2026-12-07). Logo trường là đúng bản
              của footer eiu.edu.vn: bản đứng ĐẦY ĐỦ, "EIU" vàng + tên trường kem / vàng
              (guideline: bản đầy đủ ≥ 150px ngang — cao 128px là ~159px). Vạch ngăn, rồi
              logo FabLab bản TRẮNG (hình trắng, chữ trắng — người dùng chọn) đặt thẳng lên
              nền, cao ngang logo EIU. Bản trắng đứng được trên mọi nền footer lễ hội vì
              footer luôn là màu khối tối. Cả hàng vừa 320px (đã đo); đừng nới khe hay logo
              mà không đo lại.

              Cột này chỉ có logo: câu mô tả FabLab bên dưới đã bỏ (người dùng yêu cầu,
              migration 028 xoá `footer.description`). `self-start` để hàng logo không bị
              kéo cao theo cột link dài nhất. */}
          <div className="flex items-center gap-3 self-start sm:col-span-2 sm:gap-5 lg:col-span-1">
            <a
              href="https://eiu.edu.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 focus-visible:outline-eiu-cream"
            >
              <EiuLogo variant="full" className="h-32 lg:h-36" />
            </a>
            <span aria-hidden="true" className="h-28 w-px shrink-0 bg-white/30 lg:h-32" />
            <a href="#top" className="shrink-0 focus-visible:outline-eiu-cream">
              <Logo variant="white" tagline={t.nav.brandTagline} className="h-28 sm:h-32 lg:h-36" />
            </a>
          </div>

          {columns.map((column) => (
            <nav key={column.id} className="flex flex-col gap-4">
              <h3 className={HEADING}>{column.title}</h3>
              <ul className="flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.id}>
                    <a href={link.href} className={LINK}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {social?.items?.length > 0 && (
            <nav className="flex flex-col gap-4">
              <h3 className={HEADING}>{social.title}</h3>
              <ul className="flex flex-col gap-2.5">
                {social.items.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className={LINK}
                      {...(/^https?:/.test(item.href) && { target: '_blank', rel: 'noopener noreferrer' })}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </RevealGroup>

        {/* Hàng dưới cùng như eiu.edu.vn: liên hệ chữ trắng. Địa chỉ · điện thoại · email
            DÀN HÀNG NGANG (người dùng yêu cầu 2026-12-07), mỗi mục một icon kem; màn hẹp
            thì tự xuống dòng. Bản quyền chỉ lên cùng hàng từ `xl` — liên hệ ~750px cộng bản
            quyền ~300px không vừa màn nhỏ hơn. Tiêu đề "Liên hệ" vẫn có cho screen reader,
            nhưng không vẽ — trang trường cũng không vẽ.

            `pr-14`: chừa cột cho hai nút nổi Facebook / Zalo (SocialFloat, `right-4`, rộng 44px,
            đứng trên nút về đầu trang). Cuộn hết trang thì cột nút nằm ngang đúng hàng này —
            không chừa thì nút đè dòng bản quyền (đã đo ở 320–1280px). */}
        <div className="mt-14 flex flex-col gap-6 border-t border-white/15 pt-8 pr-14 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h3 className="sr-only">{contact.title}</h3>
            <address className="flex flex-wrap items-center gap-x-7 gap-y-2.5 font-serif text-[16px] text-white not-italic">
              <span className="inline-flex items-start gap-2">
                <MapPinIcon size={18} className="mt-0.5 shrink-0 text-eiu-cream" />
                {contact.address}
              </span>
              <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                <PhoneIcon size={18} className="shrink-0 text-eiu-cream" />
                {phoneParts(contact.phone).map((part, index) => (
                  <span key={index} className="inline-flex items-center gap-2 whitespace-nowrap">
                    {index > 0 && (
                      <span aria-hidden="true" className="text-white/50">
                        |
                      </span>
                    )}
                    {part.prefix && <span>{part.prefix}</span>}
                    {part.number && (
                      <a href={`tel:${part.number.replace(/[^\d+]/g, '')}`} className={CONTACT_LINK}>
                        {part.number}
                      </a>
                    )}
                  </span>
                ))}
              </span>
              <a href={`mailto:${contact.email}`} className={CONTACT_LINK}>
                <MailIcon size={18} className="shrink-0 text-eiu-cream" />
                {contact.email}
              </a>
            </address>
          </div>
          <p className="text-caption text-eiu-cream/80 xl:shrink-0">
            © {year} {t.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  )
}

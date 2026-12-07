import { useMemo, useState } from 'react'
import { FACILITY_ICON_IDS, FacilityIcon } from '../assets/icons/Icons'
import { useT } from '../i18n/context'
import { EquipmentModal } from './EquipmentModal'
import { Button } from './ui/Button'
import { RevealGroup } from './ui/Reveal'
import { Section, SectionHeading } from './ui/Section'
import { opposite } from '../lib/pageSections'

/**
 * Lưới ĐỀU hai cột: mọi ô cùng bề rộng, cùng chiều cao ảnh, cùng khoảng cách.
 *
 * Trước 2026-12-07 đây là bento so le (ô rộng 4/6 + ô hẹp 2/6, ảnh ô rộng cao hơn).
 * Bộ phận kiểm tra chất lượng của trường chỉ ra ảnh cao không đồng nhất và nội dung
 * lệch nhau giữa các ô — nên bỏ so le, chỉ còn luân phiên màu nền và màu icon.
 *
 * Cả nền lẫn icon theo BA MÀU LOGO FabLab (người dùng chọn, 2026-12-07): xanh dương, đỏ,
 * xanh lá; nền là token `tint-*` pha nhạt từ đúng màu đó (index.css), nên lễ hội đổi
 * màu thì nền và icon đổi cùng nhau.
 *
 * Bảng theo `id` giữ màu đã chọn tay cho bốn khu hiện có; vòng lặp lo cho khu thêm
 * sau này. Cùng lý do với Pillars: tra bảng hụt rồi đọc thuộc tính là **trắng
 * nguyên trang**.
 */
const LAYOUT_CYCLE = [
  { bg: 'bg-tint-blue', icon: 'text-fablab-blue' },
  { bg: 'bg-tint-red', icon: 'text-ember' },
  { bg: 'bg-tint-green', icon: 'text-leaf' },
]

const LAYOUT = {
  'printer-3d': LAYOUT_CYCLE[0],
  cnc: LAYOUT_CYCLE[1],
  laser: LAYOUT_CYCLE[2],
  'electronics-lab': LAYOUT_CYCLE[0],
}

/** `side`: chiều trượt của tiêu đề, App tính theo các khối đang hiện (pageSections.js). */
export function Facilities({ side = 'left' }) {
  const t = useT()

  // Giữ `id` chứ không giữ object máy: đổi ngôn ngữ lúc popup đang mở thì nội dung
  // dịch theo, y như popup khóa học.
  const [openId, setOpenId] = useState(null)
  // `equipment` có thể vắng (snapshot hay database cũ hơn section này): khi đó ô
  // không có hàng nút, trang vẫn chạy.
  const devices = t.equipment?.items
  const openDevice = openId ? (devices?.find((device) => device.id === openId) ?? null) : null

  // Gom máy về đúng ô một lần. `facility` lạ thì máy không thuộc ô nào — bộ bất
  // biến chặn trường hợp đó từ lúc lưu, nên ở đây chỉ cần không sập.
  const byFacility = useMemo(() => {
    const buckets = new Map()
    for (const device of devices ?? []) {
      if (!buckets.has(device.facility)) buckets.set(device.facility, [])
      buckets.get(device.facility).push(device)
    }
    return buckets
  }, [devices])

  return (
    <Section id="facilities">
      <SectionHeading
        eyebrow={t.facilities.eyebrow}
        title={t.facilities.title}
        description={t.facilities.description}
        align="center"
        from={side}
      />

      <RevealGroup from={opposite(side)} className="mt-14 grid gap-6 md:grid-cols-2">
        {t.facilities.items.map((item, index) => {
          const layout = LAYOUT[item.id] ?? LAYOUT_CYCLE[index % LAYOUT_CYCLE.length]
          const image = item.image
          const machines = byFacility.get(item.id) ?? []
          return (
            <article
              key={item.id}
              // Từ `md` (hai cột), ô dùng subgrid: ảnh / tiêu đề / mô tả / hàng nút là bốn
              // hàng DÙNG CHUNG với ô bên cạnh, nên tiêu đề 1 dòng cạnh tiêu đề 2 dòng hay
              // mô tả dài ngắn khác nhau thì mọi phần vẫn bắt đầu cùng một độ cao. Điện
              // thoại một cột nên chỉ cần flex. Ô thiếu ảnh / thiếu máy có ít hàng hơn —
              // vẫn đúng thứ tự, chỉ chừa hàng trống.
              className={`flex min-w-0 flex-col gap-5 rounded-card-sm md:row-span-4 md:grid md:grid-rows-subgrid md:gap-5 md:rounded-card p-6 md:p-8 ${layout.bg}`}
            >
              {/* Ảnh thật của xưởng. Huy hiệu icon nổi ở góc dưới trái giống card
                  khóa học, để hai lưới ảnh trên trang cùng một ngôn ngữ hình.

                  Thiếu ảnh thì bỏ hẳn khối này: không có ảnh mặc định, mà `img`
                  với `src` là `undefined` sẽ hiện biểu tượng ảnh vỡ. */}
              {image && (
                <div className="relative overflow-hidden rounded-image-sm bg-ash/30">
                  <img
                    src={image.url}
                    width={image.width}
                    height={image.height}
                    alt={t.facilities.imageAlt.replace('{title}', item.title)}
                    loading="lazy"
                    decoding="async"
                    className="block h-56 w-full object-cover md:h-64"
                  />
                  {FACILITY_ICON_IDS.has(item.id) && (
                    <span
                      className={`absolute bottom-3 left-3 inline-flex size-12 items-center justify-center rounded-pill bg-white shadow-ambient ${layout.icon}`}
                    >
                      <FacilityIcon id={item.id} size={26} />
                    </span>
                  )}
                </div>
              )}

              <h3 className="text-heading-sm text-ink">{item.title}</h3>
              <p className="text-body-sm text-graphite">{item.description}</p>

              {/* Máy trong ô này — mỗi nút mở popup thông số. `mt-auto` (điện thoại) và
                  `self-end` (subgrid) đẩy hàng nút xuống đáy để các ô cùng hàng thẳng
                  chân nhau. */}
              {machines.length > 0 && (
                <ul aria-label={t.equipment.listLabel} className="mt-auto flex flex-wrap gap-2 md:self-end">
                  {machines.map((device) => (
                    <li key={device.id}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setOpenId(device.id)}
                      >
                        <span className="sr-only">{t.equipment.openLabel} </span>
                        {device.name}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          )
        })}
      </RevealGroup>

      {t.equipment && <EquipmentModal device={openDevice} onClose={() => setOpenId(null)} />}
    </Section>
  )
}

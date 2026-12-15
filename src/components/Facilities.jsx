import { useEffect, useMemo, useState } from 'react'
import { ArrowRightIcon, FACILITY_ICON_IDS, FacilityIcon } from '../assets/icons/Icons'
import { useT } from '../i18n/context'
import { FacilityModal } from './FacilityModal'
import { Button } from './ui/Button'
import { Reveal, RevealGroup } from './ui/Reveal'
import { Section, SectionHeading } from './ui/Section'
import { onOpenFacility } from '../lib/pageEvents'
import { opposite } from '../lib/pageSections'

/**
 * Hai KHÔNG GIAN, mỗi không gian một lưới ĐỀU hai cột (từ 2026-12-10, API 26): FabLab (học
 * tập & nghiên cứu · điện, điện tử · xưởng · in 3D & đồ án) và STEM Lab (trưng bày · lớp
 * học). Trước đó là một lưới 4 ô theo LOẠI MÁY. Không gian nằm ở `facilities.groups`, ô
 * trỏ về bằng `group` — cùng mẫu với nhóm khóa học.
 *
 * Lưới đều (không bento so le) theo góp ý của bộ phận kiểm tra chất lượng 2026-12-07: ảnh
 * cùng chiều cao, nội dung thẳng hàng giữa các ô. Nền + icon theo BA MÀU LOGO FabLab; nền
 * là token `tint-*` pha nhạt từ đúng màu đó (index.css), nên lễ hội đổi màu thì nền và icon
 * đổi cùng nhau.
 *
 * Cả thẻ bấm được (từ API 27, thay hàng nút tên máy): mở popup khu vực với carousel ảnh 3D —
 * ảnh khu → bộ ảnh tải lên (section `facilityGallery`) → ảnh từng máy kèm thông số.
 *
 * Bảng theo `id` giữ màu đã chọn tay cho các khu hiện có; vòng lặp lo cho khu thêm sau
 * này. Cùng lý do với Pillars: tra bảng hụt rồi đọc thuộc tính là **trắng nguyên trang**.
 */
const LAYOUT_CYCLE = [
  { bg: 'bg-tint-blue', icon: 'text-fablab-blue' },
  { bg: 'bg-tint-red', icon: 'text-ember' },
  { bg: 'bg-tint-green', icon: 'text-leaf' },
]

const LAYOUT = {
  study: LAYOUT_CYCLE[0],
  'electronics-lab': LAYOUT_CYCLE[1],
  workshop: LAYOUT_CYCLE[2],
  'printer-3d': LAYOUT_CYCLE[0],
  'stem-showcase': LAYOUT_CYCLE[1],
  'stem-classroom': LAYOUT_CYCLE[2],
}

/**
 * Gom ô về đúng không gian. `group` lạ (hay vắng) thì rơi vào không gian CUỐI — đặt sai chỗ
 * nhưng vẫn nhìn thấy được, như `groupActivities`; invariants chặn trường hợp đó từ lúc lưu.
 */
function groupFacilities(groups, items) {
  const buckets = new Map(groups.map((group) => [group.id, []]))
  const fallback = groups.at(-1)?.id
  for (const item of items) (buckets.get(item.group) ?? buckets.get(fallback))?.push(item)
  return buckets
}

/**
 * Slide của carousel cho một khu, theo thứ tự: ảnh chính của khu → bộ ảnh tải lên (đúng thứ tự
 * danh sách, bỏ mục chưa gắn file) → từng máy (kể cả máy chưa có ảnh: slide chữ, để thông số
 * vẫn xem được).
 */
function slidesFor(item, t) {
  const slides = []
  if (item.image) {
    slides.push({ key: 'area', kind: 'area', image: item.image, alt: t.facilities.imageAlt.replace('{title}', item.title) })
  }
  const photoAlt = t.facilityGallery?.photoAlt ?? t.facilities.imageAlt
  for (const photo of t.facilityGallery?.items ?? []) {
    if (photo.facility !== item.id || !photo.image) continue
    slides.push({
      key: `photo-${photo.id}`,
      kind: 'photo',
      image: photo.image,
      caption: photo.caption,
      alt: photo.caption ?? photoAlt.replace('{title}', item.title),
    })
  }
  for (const device of t.equipment?.items ?? []) {
    if (device.facility !== item.id) continue
    slides.push({
      key: `device-${device.id}`,
      kind: 'device',
      image: device.image,
      device,
      caption: device.name,
      alt: t.equipment.imageAlt.replace('{name}', device.name),
    })
  }
  return slides
}

/** Một ô khu vực. `headingLevel`: h4 dưới h3 của không gian; h3 khi lưới phẳng (bản cũ). */
function FacilityCard({ item, index, cta, onOpen, headingLevel: Heading }) {
  const t = useT()
  const layout = LAYOUT[item.id] ?? LAYOUT_CYCLE[index % LAYOUT_CYCLE.length]
  const image = item.image
  const hasIcon = FACILITY_ICON_IDS.has(item.id)

  return (
    <article
      // Từ `md` (hai cột), ô dùng subgrid: ảnh / tiêu đề / mô tả / hàng nút là bốn hàng DÙNG
      // CHUNG với ô bên cạnh, nên tiêu đề 1 dòng cạnh tiêu đề 2 dòng hay mô tả dài ngắn khác
      // nhau thì mọi phần vẫn bắt đầu cùng một độ cao. Điện thoại một cột nên chỉ cần flex.
      //
      // Cả thẻ bấm được nhờ nút ở hàng cuối phủ lớp `after` lên toàn thẻ (mẫu của CourseCard):
      // tiêu đề vẫn là heading thật, không bị nhét vào trong nút. Transition của hover nhấc
      // thẻ nằm ở rule reveal trong index.css (bẫy 2) — đừng khai utility transition ở đây.
      className={`group relative flex min-w-0 flex-col gap-5 rounded-card-sm md:row-span-4 md:grid md:grid-rows-subgrid md:gap-5 md:rounded-card p-6 md:p-8 hover:-translate-y-1 hover:shadow-ambient-lift ${layout.bg}`}
    >
      {/* Ảnh thật của khu. Huy hiệu icon nổi ở góc dưới trái giống card khóa học.

          Thiếu ảnh (khu chưa chụp — admin tải sau qua dashboard) thì vẽ khung GIỮ CHỖ cùng
          chiều cao với icon lớn: hàng ảnh của subgrid luôn có mặt nên hai ô cạnh nhau vẫn
          thẳng hàng. Không có ảnh mặc định — `img` với `src` là `undefined` hiện ảnh vỡ. */}
      {image ? (
        <div className="relative overflow-hidden rounded-image-sm bg-ash/30">
          <img
            src={image.url}
            width={image.width}
            height={image.height}
            alt={t.facilities.imageAlt.replace('{title}', item.title)}
            loading="lazy"
            decoding="async"
            className="block h-56 w-full object-cover transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-105 md:h-64"
          />
          {hasIcon && (
            <span
              className={`absolute bottom-3 left-3 inline-flex size-12 items-center justify-center rounded-pill bg-white shadow-ambient ${layout.icon}`}
            >
              <FacilityIcon id={item.id} size={26} />
            </span>
          )}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className={`flex h-56 items-center justify-center rounded-image-sm bg-white/60 md:h-64 ${layout.icon}`}
        >
          {hasIcon && <FacilityIcon id={item.id} size={64} className="opacity-80" />}
        </div>
      )}

      <Heading className="text-heading-sm text-ink">{item.title}</Heading>
      <p className="text-body-sm text-graphite">{item.description}</p>

      {/* Nút mở popup khu vực; lớp `after` phủ cả thẻ. Nút KHÔNG tự đặt `relative` (Button chỉ
          đặt khi đeo vật trang trí mùa, biến thể này không đeo) — có thì lớp phủ co về nút.
          `mt-auto` (điện thoại) và `self-end` (subgrid) đẩy nút xuống đáy cho thẳng chân. */}
      <Button
        type="button"
        variant="signalOutline"
        onClick={() => onOpen(item.id)}
        className="mt-auto w-full after:absolute after:inset-0 after:content-[''] md:self-end"
      >
        {cta}
        <ArrowRightIcon size={16} />
        <span className="sr-only">— {item.title}</span>
      </Button>
    </article>
  )
}

/** `side`: chiều trượt của tiêu đề, App tính theo các khối đang hiện (pageSections.js). */
export function Facilities({ side = 'left' }) {
  const t = useT()

  // Giữ `id` của KHU chứ không giữ object: đổi ngôn ngữ lúc popup đang mở thì nội dung dịch
  // theo, y như popup khóa học.
  const [openId, setOpenId] = useState(null)
  const openArea = openId ? (t.facilities.items.find((item) => item.id === openId) ?? null) : null
  // Trợ lý ảo (nút "Xem khu vực") mở popup từ ngoài section — xem lib/pageEvents.js.
  useEffect(() => onOpenFacility(setOpenId), [])
  const slides = useMemo(() => (openArea ? slidesFor(openArea, t) : []), [openArea, t])

  // Nhãn của popup. `facilityGallery` vắng (snapshot / database chưa áp migration 034) thì
  // mượn nhãn có sẵn của section khác — trang không sập, chỉ chữ kém sát nghĩa hơn.
  const gallery = t.facilityGallery
  const labels = {
    cta: gallery?.cta ?? t.equipment?.openLabel ?? t.facilities.title,
    previous: gallery?.previous ?? t.projects?.previous ?? '←',
    next: gallery?.next ?? t.projects?.next ?? '→',
    goTo: gallery?.goTo ?? t.projects?.goTo ?? '{n}',
    counter: gallery?.counter ?? '{n} / {total}',
    empty: gallery?.empty ?? null,
    specsShow: gallery?.specsShow ?? t.equipment?.specsTitle,
    specsHide: gallery?.specsHide ?? t.equipment?.specsTitle,
    close: gallery?.close ?? t.equipment?.close ?? t.courses?.modal?.close ?? '×',
  }

  // Vắng `groups` = bản lịch sử trước API 26 (khôi phục ghi không qua schema): vẽ một lưới
  // phẳng như trước, không tiêu đề không gian.
  const groups = t.facilities.groups?.length ? t.facilities.groups : null
  const byGroup = useMemo(
    () => (groups ? groupFacilities(groups, t.facilities.items) : null),
    [groups, t.facilities.items],
  )

  const renderGrid = (items, from, headingLevel) => (
    <RevealGroup from={from} className="grid gap-6 md:grid-cols-2">
      {items.map((item, index) => (
        <FacilityCard
          key={item.id}
          item={item}
          index={index}
          cta={labels.cta}
          onOpen={setOpenId}
          headingLevel={headingLevel}
        />
      ))}
    </RevealGroup>
  )

  return (
    <Section id="facilities">
      <SectionHeading
        eyebrow={t.facilities.eyebrow}
        title={t.facilities.title}
        description={t.facilities.description}
        align="center"
        from={side}
      />

      {groups ? (
        // Hai không gian trượt vào ngược chiều nhau (như hai nhóm khóa học), bắt đầu ngược
        // chiều tiêu đề section. Tiêu đề không gian để `up` — trượt ngang nữa thì quá ồn.
        <div className="mt-14 flex flex-col gap-16 md:gap-20">
          {groups.map((group, index) => (
            // Neo suy từ `group.id`: menu trỏ `#facilities-fablab`, `#facilities-stemlab`.
            <div key={group.id} id={`facilities-${group.id}`} className="flex flex-col gap-8">
              {/* h3: dưới h2 của section, trên h4 của từng ô. */}
              <Reveal className="flex flex-col gap-3">
                <h3 className="text-heading-sm md:text-heading-lg text-ink">{group.title}</h3>
                <p className="max-w-[620px] text-body-sm text-graphite">{group.description}</p>
              </Reveal>
              {renderGrid(byGroup.get(group.id) ?? [], index % 2 === 0 ? opposite(side) : side, 'h4')}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-14">{renderGrid(t.facilities.items, opposite(side), 'h3')}</div>
      )}

      <FacilityModal
        area={openArea}
        groupTitle={groups?.find((group) => group.id === openArea?.group)?.title}
        slides={slides}
        labels={labels}
        equipmentLabels={t.equipment}
        onClose={() => setOpenId(null)}
      />
    </Section>
  )
}

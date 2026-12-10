import { useMemo } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, ClockIcon, MapPinIcon, PauseIcon, PlayIcon, TicketIcon } from '../assets/icons/Icons'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useSlideshow } from '../hooks/useSlideshow'
import { useT } from '../i18n/context'
import { eventRegisterLabel } from '../lib/activities'
import { track } from '../lib/track'
import { ActivityVideoBanner } from './ActivityVideoBanner'
import { useRegister } from './register/RegisterContext'
import { SlideProgress } from './SlideProgress'
import { Button } from './ui/Button'
import { Pill } from './ui/Pill'
import { Reveal } from './ui/Reveal'
import { RoundButton } from './ui/RoundButton'
import { Section, SectionHeading } from './ui/Section'
import { opposite } from '../lib/pageSections'

/** Mỗi loại hoạt động một sắc nhãn, để lướt qua là phân biệt được ngay. */
const KIND_TONES = {
  competition: 'signal',
  seminar: 'wash',
  workshop: 'outline',
  partnership: 'ink',
}

/** Thời gian mỗi slide đứng (ms) — cũng là thời lượng chấm đang chọn tô đầy. */
const SLIDE_MS = 6500

/** Dòng thông tin dưới mô tả thẻ sự kiện: trường của mục · nhãn đọc · icon (từ API 24). */
const EVENT_FACTS = [
  { key: 'time', label: 'timeLabel', Icon: ClockIcon },
  { key: 'venue', label: 'venueLabel', Icon: MapPinIcon },
  { key: 'fee', label: 'feeLabel', Icon: TicketIcon },
]

/**
 * Giờ · địa điểm · chi phí. Chỉ vẽ dòng có dữ liệu; mục không có dòng nào thì không vẽ gì.
 * Nhãn (`timeLabel`…) là `dt` ẩn cho trình đọc màn hình — mắt thường thấy icon. Thiếu nhãn
 * (bản lịch sử cũ) thì `dt` rỗng — cấu trúc `dl` vẫn hợp lệ, dòng vẫn đọc được.
 */
function EventFacts({ item, labels }) {
  const facts = EVENT_FACTS.filter(({ key }) => item[key])
  if (facts.length === 0) return null
  return (
    <dl className="flex flex-col gap-2 text-body-sm text-ink">
      {facts.map(({ key, label, Icon }) => (
        <div key={key} className="flex items-start gap-2.5">
          <Icon className="mt-0.5 shrink-0 text-signal" />
          <dt className="sr-only">{labels[label] ?? ''}</dt>
          <dd>{item[key]}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * Khối nào chứa hoạt động nào — vẫn suy từ `kind`, KHÔNG có trường `group` trên
 * từng hoạt động.
 *
 * Section Khóa học buộc phải có `courses.items[].group` vì chuyên mục của trường
 * không suy ra được từ trường nào khác. Ở đây thì `kind` ĐÃ LÀ thứ quyết định:
 * "cuộc thi" đúng bằng `kind: 'competition'`. Thêm một trường `group` song song
 * trên từng mục chỉ là chép lại thông tin đã có, và sớm muộn hai chỗ sẽ lệch nhau.
 *
 * Chỗ đã đổi: danh sách `kind` của mỗi khối chuyển từ bảng viết cứng ở đây sang
 * `activities.groups[].kinds` trong i18n. Đó vẫn là **một danh sách cho mỗi khối**
 * chứ không phải một trường cho mỗi mục, nên lập luận trên còn nguyên — nhưng giờ
 * thêm một `kind` mới là sửa đúng chỗ dữ liệu, không phải sửa component.
 *
 * Trước đây `kind` lạ tra ra `undefined` và hoạt động **biến mất khỏi trang không
 * một lời cảnh báo** — kiểu lỗi tệ nhất, vì không có gì hỏng để lần theo. Giờ nó
 * rơi vào khối cuối: đặt sai chỗ thì nhìn thấy được và sửa được.
 */
function groupActivities(groups, items) {
  const buckets = new Map(groups.map((group) => [group.id, []]))
  const groupOfKind = new Map()
  for (const group of groups) {
    for (const kind of group.kinds ?? []) groupOfKind.set(kind, group.id)
  }

  const fallback = groups.at(-1)?.id
  for (const item of items) {
    const target = groupOfKind.get(item.kind) ?? fallback
    buckets.get(target)?.push(item)
  }
  return buckets
}

/** Khe giữa hai thẻ trong hàng (px) — dùng cả cho bề rộng thẻ lẫn quãng trượt. */
const CARD_GAP = 24

/**
 * Một khối hoạt động dạng carousel NHIỀU THẺ (khối không bật `videoBanner` — Tin tức và sự
 * kiện): mỗi lúc thấy 3 thẻ ở `lg`, 2 ở `md`, 1 trên điện thoại (người dùng yêu cầu
 * 2026-12-10, thay bản một thẻ ảnh trái / chữ phải). Mỗi lượt trượt MỘT thẻ, nên số vị trí
 * là `tổng − số thẻ thấy + 1`: hết vị trí cuối thì quay về đầu, không có ô trống cuối hàng.
 *
 * Chấm đang chọn là BỘ ĐẾM GIỜ (`SlideProgress variant="dots"`), một chấm cho mỗi VỊ TRÍ.
 * Dừng khi rê chuột vào hàng thẻ (`pauseOnHover`), khi focus bàn phím, khi ra khỏi khung
 * nhìn, hoặc khi bấm nút ⏸. Giảm chuyển động: không tự chạy, xem `useSlideshow`.
 *
 * Trượt bằng `transform` trên track luôn mount (không dính bẫy 4). Các thẻ cùng hàng cao
 * bằng nhau (flex `stretch`), nút đăng ký dồn đáy thẻ. Poster `object-contain` trên nền
 * pastel — nguồn trộn poster dọc với ảnh chụp ngang, `object-cover` sẽ cắt mất tiêu đề
 * poster hoặc mặt người. Thẻ nằm ngoài khung: `inert` + `aria-hidden`.
 */
function ActivityCarousel({ group, items, from }) {
  const t = useT()
  const { openEventRegister } = useRegister()
  const labels = t.activities
  const total = items.length
  const isLg = useMediaQuery('(min-width: 1024px)')
  const isMd = useMediaQuery('(min-width: 768px)')
  const perView = Math.min(total, isLg ? 3 : isMd ? 2 : 1) || 1
  const positions = Math.max(1, total - perView + 1)
  const show = useSlideshow(positions, { pauseOnHover: true })
  const { current, cycle, go, goTo, autoplay, playing, running, playState, regionProps } = show

  // Khối rỗng thì không dựng carousel.
  if (total === 0) return null

  // Thiếu nhãn (bản lịch sử cũ, database chưa áp migration 010) thì rơi về tiêu đề
  // section — vẫn đọc được, trang không sập.
  const label = (key) => labels[key] ?? labels.title
  const multiple = positions > 1
  // Bề rộng một thẻ và quãng trượt mỗi bước: `100%` là bề rộng track (= khung nhìn).
  const cardBasis = `calc((100% - ${(perView - 1) * CARD_GAP}px) / ${perView})`
  const offset = `calc(${-current} * (100% + ${CARD_GAP}px) / ${perView})`

  const previous = (
    <RoundButton label={label('previous')} onClick={() => go(-1)}>
      <ArrowLeftIcon />
    </RoundButton>
  )
  const next = (
    <RoundButton label={label('next')} onClick={() => go(1)}>
      <ArrowRightIcon />
    </RoundButton>
  )

  return (
    // Neo suy từ `group.id`: menu ở navbar trỏ thẳng vào `#events`.
    <div id={group.id} className="flex flex-col">
      {/* h3: nằm dưới h2 của section, và trên h4 là tên từng hoạt động. */}
      <Reveal className="flex flex-col items-center gap-3 text-center">
        <h3 className="text-heading-sm md:text-heading-lg text-ink">{group.title}</h3>
        <p className="max-w-[620px] text-body-sm text-graphite">{group.description}</p>
      </Reveal>

      <Reveal from={from} className="mt-8 flex items-center gap-5">
        {/* Mũi tên hai bên thẻ từ md. Ẩn/hiện đặt trên DIV bọc, không truyền vào nút. */}
        {multiple && <div className="hidden md:block">{previous}</div>}

        <div
          {...regionProps}
          role="region"
          aria-roledescription="carousel"
          aria-label={group.title}
          className="min-w-0 flex-1 touch-pan-y select-none overflow-hidden rounded-card-sm outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4"
        >
          <div
            className="flex transition-transform duration-700 ease-[var(--ease-out-soft)] motion-reduce:transition-none"
            style={{ gap: CARD_GAP, transform: `translateX(${offset})` }}
          >
            {items.map((item, index) => {
              const visible = index >= current && index < current + perView
              const registerLabel = eventRegisterLabel(t, item)
              return (
                <article
                  key={item.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} / ${total}`}
                  aria-hidden={visible ? undefined : true}
                  inert={!visible}
                  className="flex shrink-0 flex-col overflow-hidden rounded-card-sm border border-ash/60 bg-white"
                  style={{ flexBasis: cardBasis }}
                >
                  <div className="flex h-[220px] items-center justify-center bg-wash p-4 sm:h-[240px]">
                    {item.image && (
                      <img
                        src={item.image.url}
                        width={item.image.width}
                        height={item.image.height}
                        alt={labels.imageAlt.replace('{title}', item.title)}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="max-h-full w-auto max-w-full rounded-image-sm object-contain"
                      />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5 md:p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* `kind` lạ vẫn hiện được nhãn: rơi về sắc mặc định và lấy chính
                          `kind` làm chữ, thay vì một nhãn trống không đọc được. */}
                      <Pill tone={KIND_TONES[item.kind] ?? 'outline'}>{labels.kinds[item.kind] ?? item.kind}</Pill>
                      {item.date && <Pill tone="outline">{item.date}</Pill>}
                    </div>
                    {/* Giữ chỗ đủ 2 dòng: tiêu đề 1 dòng không kéo mô tả lên cao hơn thẻ bên cạnh. */}
                    <h4 className="min-h-[2lh] text-heading-sm text-ink">{item.title}</h4>
                    {/* Mô tả ĐẦY ĐỦ, không cắt: mục không có trang chi tiết nào khác để đọc tiếp. */}
                    <p className="text-body-sm text-graphite">{item.description}</p>
                    {/* Giờ · địa điểm · chi phí + nút dồn ĐÁY thẻ (`mt-auto`): mọi thẻ cao bằng
                        thẻ cao nhất của cả khối, nên chỗ trống dồn lên trên khối này và thông
                        tin các thẻ cùng hàng thẳng nhau. */}
                    <div className="mt-auto flex flex-col gap-4 pt-2">
                      <EventFacts item={item} labels={labels} />
                      {/* Nút đăng ký theo loại ("Đăng ký Workshop / hội thảo"): mở form sự kiện,
                          chọn sẵn hoạt động này. Không vẽ khi loại không có nhãn (lễ hợp tác) hoặc
                          admin bật "Đóng đăng ký" — luật ở eventRegisterLabel. `wrap`: thẻ ở 320px
                          chỉ ~250px. */}
                      {registerLabel && (
                        <Button
                          type="button"
                          wrap
                          className="self-start"
                          aria-haspopup="dialog"
                          onClick={() => {
                            track('cta_click', 'events')
                            openEventRegister(item.id, 'events')
                          }}
                        >
                          {registerLabel}
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        {multiple && <div className="hidden md:block">{next}</div>}
      </Reveal>

      {/* Đọc slide mới khi người dùng tự chuyển; đang tự chạy thì im (mẫu carousel
          của WAI-ARIA) — đọc mỗi 6,5 giây là quấy rầy. */}
      <p className="sr-only" aria-live={running ? 'off' : 'polite'}>
        {current + 1} / {positions} — {items[current].title}
      </p>

      {/* Điện thoại: hàng chấm riêng một dòng, bên dưới là ← ⏸ → (chen chung một hàng thì
          11 chấm gãy thành 2–3 dòng ở 320–390px). Từ md: chấm + nút dừng chung một hàng,
          mũi tên đã đứng hai bên hàng thẻ. Một chấm cho mỗi VỊ TRÍ, không phải mỗi thẻ. */}
      {multiple && (
        <Reveal className="mt-6 flex flex-col items-center gap-4 md:flex-row md:justify-center">
          <SlideProgress
            variant="dots"
            items={items.slice(0, positions)}
            current={current}
            cycle={cycle}
            autoplay={autoplay}
            playState={playState}
            durationMs={SLIDE_MS}
            onDone={() => go(1)}
            goTo={goTo}
            label={label('goTo')}
          />

          <div className="flex items-center gap-3">
            <div className="md:hidden">{previous}</div>
            {/* Nút dừng bắt buộc (WCAG 2.2.2): nội dung tự chuyển hơn 5 giây. */}
            {autoplay && (
              <RoundButton label={label(playing ? 'pause' : 'play')} onClick={show.togglePlaying}>
                {playing ? <PauseIcon /> : <PlayIcon />}
              </RoundButton>
            )}
            <div className="md:hidden">{next}</div>
          </div>
        </Reveal>
      )}
    </div>
  )
}

/** `side`: chiều trượt của tiêu đề, App tính theo các khối đang hiện (pageSections.js). */
export function Activities({ side = 'left' }) {
  const t = useT()

  // Gom hoạt động về đúng khối một lần, thay vì lọc lại ở mỗi lần render khối.
  const byGroup = useMemo(
    () => groupActivities(t.activities.groups, t.activities.items),
    [t.activities.groups, t.activities.items],
  )

  return (
    // `contained={false}`: banner video tràn hết bề ngang màn hình, nên phần còn lại tự
    // đặt `container-page` của mình.
    <Section id="activities" contained={false}>
      <div className="container-page">
        <SectionHeading
          eyebrow={t.activities.eyebrow}
          title={t.activities.title}
          description={t.activities.description}
          align="center"
          from={side}
        />
      </div>

      {/* Hai khối trượt vào ngược chiều nhau, và ngược chiều tiêu đề section. */}
      <div className="mt-14 flex flex-col gap-16 md:gap-20">
        {t.activities.groups.map((group, index) => {
          const props = {
            group,
            items: byGroup.get(group.id) ?? [],
            from: index % 2 === 0 ? opposite(side) : side,
          }
          return group.videoBanner ? (
            <ActivityVideoBanner key={group.id} {...props} />
          ) : (
            <div key={group.id} className="container-page">
              <ActivityCarousel {...props} />
            </div>
          )
        })}
      </div>
    </Section>
  )
}

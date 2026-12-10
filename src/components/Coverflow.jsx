import { ArrowLeftIcon, ArrowRightIcon } from '../assets/icons/Icons'
import { useSlideshow } from '../hooks/useSlideshow'
import { RoundButton } from './ui/RoundButton'

/** Quá số này thì bỏ hàng chấm — chấm dày đặc không bấm trúng được, còn bộ đếm thì vẫn đủ. */
const MAX_DOTS = 12

/** Nhãn có `{n}` thì thay; nhãn kiểu "Xem dự án số" (đường lui) thì nối số vào cuối. */
const withNumber = (label, n) => (label.includes('{n}') ? label.replace('{n}', n) : `${label} ${n}`)

/**
 * Vị trí 3D của một slide theo khoảng cách `d` tới slide đang xem (âm = bên trái).
 *
 * Ghi bằng `style` chứ không bằng class: đây là số tính ra lúc chạy, Tailwind không sinh
 * được CSS cho chuỗi dựng động. Hai bên nghiêng ra sau và lùi sâu; xa hơn hai bậc thì ẩn.
 * `translateX` tính theo bề rộng CHÍNH slide nên tỉ lệ giữ nguyên ở mọi bề rộng popup.
 */
function placement(d) {
  if (d === 0) return { transform: 'translateX(0) translateZ(0) rotateY(0deg)', opacity: 1, zIndex: 10 }
  const distance = Math.abs(d)
  const sign = Math.sign(d)
  const shift = 50 + 24 * (distance - 1)
  return {
    transform: `translateX(${sign * shift}%) translateZ(${-distance * 200}px) rotateY(${-sign * 45}deg)`,
    opacity: distance === 1 ? 1 : distance === 2 ? 0.55 : 0,
    zIndex: 10 - distance,
  }
}

/** Khung ảnh của một slide. Ảnh luôn `contain` — ảnh khu có cả dọc lẫn ngang, cắt là mất chủ thể. */
function SlideFrame({ slide }) {
  if (slide.kind === 'device') {
    // Ảnh SẢN PHẨM nền trắng: đặt thẳng trên nền trắng có viền, không nền mờ.
    return (
      <div className="flex size-full items-center justify-center rounded-image-sm border border-ash/70 bg-white p-6">
        {slide.image ? (
          <img
            src={slide.image.url}
            width={slide.image.width}
            height={slide.image.height}
            alt={slide.alt}
            draggable="false"
            className="max-h-full w-auto max-w-full object-contain"
          />
        ) : (
          <span className="text-center text-heading-sm text-ink">{slide.device.name}</span>
        )}
      </div>
    )
  }
  return (
    <div className="relative size-full overflow-hidden rounded-image-sm bg-ink">
      {/* Nền: chính ảnh đó phóng to + mờ, lấp khoảng trống hai bên ảnh dọc (như banner Cuộc
          thi). Cùng URL nên trình duyệt chỉ tải một lần. */}
      <img
        src={slide.image.url}
        alt=""
        aria-hidden="true"
        draggable="false"
        className="absolute inset-0 size-full scale-110 object-cover opacity-50 blur-xl"
      />
      <img
        src={slide.image.url}
        width={slide.image.width}
        height={slide.image.height}
        alt={slide.alt}
        draggable="false"
        className="relative size-full object-contain"
      />
    </div>
  )
}

/**
 * Carousel ảnh kiểu coverflow cho popup khu vực: slide giữa phẳng, hai bên nghiêng ra sau.
 *
 * Bộ não là `useSlideshow` (chung với Projects / Activities): phím ← →, vuốt / kéo 40px, nuốt
 * click sau khi kéo. Không vẽ vạch tiến trình nên KHÔNG tự chạy — không cần nút dừng.
 *
 * Mọi slide luôn mount và chỉ đổi `style`, nên transition chạy được (bẫy 4: phần tử vừa mount
 * không có transition). Slide bên cạnh bấm được để chuyển tới (chuột / chạm); bàn phím dùng
 * nút ← → / chấm / phím mũi tên. Slide chỉ chứa ảnh, không có gì focus được bên trong.
 *
 * `children(slide, index)` vẽ phần chú thích bên dưới — popup lo nội dung (chú thích ảnh, tên
 * máy + thông số). Gắn `key` theo khu ở chỗ dùng để mở khu khác thì về slide đầu.
 */
export function Coverflow({ slides, labels, label, children }) {
  const total = slides.length
  const { current, go, goTo, regionProps } = useSlideshow(total)
  const multiple = total > 1
  const slide = slides[current]

  return (
    <div
      {...regionProps}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="flex flex-col gap-5 rounded-image-sm outline-none focus-visible:ring-2 focus-visible:ring-signal"
    >
      {/* Sân khấu: khung tỉ lệ cố định, cắt phần slide bên vượt mép (không tràn ngang popup).
          `touch-pan-y`: trình duyệt giữ cuộn dọc, cử chỉ ngang về tay hook. */}
      <div className="relative aspect-[4/3] w-full touch-pan-y overflow-hidden select-none sm:aspect-[16/10] [perspective:1400px]">
        {slides.map((item, index) => {
          const d = index - current
          const style = placement(d)
          const side = d !== 0 && Math.abs(d) <= 2
          return (
            <div
              key={item.key}
              // Chỉ `aria-hidden`, KHÔNG `inert`: `inert` chặn luôn cú bấm vào slide bên.
              aria-hidden={d !== 0}
              role={d === 0 ? 'group' : undefined}
              aria-roledescription={d === 0 ? 'slide' : undefined}
              aria-label={d === 0 ? labels.counter.replace('{n}', index + 1).replace('{total}', total) : undefined}
              onClick={side ? () => goTo(index) : undefined}
              style={style}
              className={[
                'absolute inset-y-[6%] left-[9%] w-[82%] sm:left-[18%] sm:w-[64%]',
                'transition-[transform,opacity] duration-500 ease-[var(--ease-out-soft)] motion-reduce:transition-none',
                side ? 'cursor-pointer' : '',
                Math.abs(d) > 2 ? 'pointer-events-none' : '',
              ].join(' ')}
            >
              <SlideFrame slide={item} />
              {/* Slide bên tối đi một chút để slide giữa nổi lên. */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-image-sm bg-ink transition-opacity duration-500 motion-reduce:transition-none ${d === 0 ? 'opacity-0' : 'opacity-30'}`}
              />
            </div>
          )
        })}
      </div>

      {multiple && (
        <div className="flex items-center justify-between gap-4">
          <RoundButton label={labels.previous} onClick={() => go(-1)}>
            <ArrowLeftIcon />
          </RoundButton>
          <div className="flex min-w-0 flex-col items-center gap-3">
            {/* Dưới `sm` bỏ hàng chấm: kẹp giữa hai nút tròn thì 7 chấm đã gãy hai dòng ở 320–390px;
                bộ đếm bên dưới vẫn đủ. */}
            {total <= MAX_DOTS && (
              <div className="hidden flex-wrap justify-center gap-2 sm:flex">
                {slides.map((item, index) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={withNumber(labels.goTo, index + 1)}
                    aria-current={index === current ? 'true' : undefined}
                    className="grid size-6 cursor-pointer place-items-center"
                  >
                    <span
                      className={`block h-2 rounded-pill transition-all duration-300 ${index === current ? 'w-6 bg-signal' : 'w-2 bg-ash'}`}
                    />
                  </button>
                ))}
              </div>
            )}
            <span className="text-caption text-steel tabular-nums" aria-hidden="true">
              {labels.counter.replace('{n}', current + 1).replace('{total}', total)}
            </span>
          </div>
          <RoundButton label={labels.next} onClick={() => go(1)}>
            <ArrowRightIcon />
          </RoundButton>
        </div>
      )}

      {/* Đọc cho trình đọc màn hình khi đổi slide: "2 / 7 — chú thích". */}
      <p className="sr-only" aria-live="polite">
        {multiple && `${labels.counter.replace('{n}', current + 1).replace('{total}', total)} — `}
        {slide.caption ?? slide.alt}
      </p>

      {children?.(slide, current)}
    </div>
  )
}

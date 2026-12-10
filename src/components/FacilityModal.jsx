import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDownIcon, CloseIcon } from '../assets/icons/Icons'
import { useScrollLock } from '../hooks/useScrollLock'
import { Coverflow } from './Coverflow'
import { EquipmentSpecs } from './EquipmentSpecs'
import { Button } from './ui/Button'
import { Pill } from './ui/Pill'

const TITLE_ID = 'facility-modal-title'

/**
 * Chú thích dưới slide đang xem. Slide máy: tên + loại + nút mở bảng thông số. Gắn `key` theo
 * slide ở chỗ dùng, nên đổi slide là bảng tự thu lại (state mới).
 */
function SlideCaption({ slide, labels, equipmentLabels }) {
  const [open, setOpen] = useState(false)
  const specsId = useId()

  if (slide.kind !== 'device') {
    return slide.caption ? <p className="text-center text-body-sm text-graphite">{slide.caption}</p> : null
  }

  const { device } = slide
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col items-start gap-2">
          {device.type && <Pill tone="wash">{device.type}</Pill>}
          <h3 className="text-heading-sm text-ink">{device.name}</h3>
        </div>
        {equipmentLabels && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={specsId}
          >
            {open ? labels.specsHide : labels.specsShow}
            <ChevronDownIcon className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </Button>
        )}
      </div>
      {open && <EquipmentSpecs id={specsId} specs={device.specs} labels={equipmentLabels} />}
    </div>
  )
}

/**
 * Popup của một khu vực ở section Thiết bị (từ API 27, thay popup thông số từng máy): tên không
 * gian, tên + mô tả khu, rồi carousel coverflow gồm ảnh khu → bộ ảnh tải lên → ảnh từng máy.
 *
 * Cùng khung với CourseModal / EquipmentModal cũ và cùng lý do: `<dialog>` gốc lo bẫy focus,
 * Esc, trả focus về thẻ vừa bấm và `inert` cho nền. Khoá cuộn qua `useScrollLock` (trên
 * `<html>` — đặt trên `<body>` là chết navbar sticky).
 *
 * `area` là `null` khi đóng; component luôn mount để `<dialog>` giữ trạng thái.
 */
export function FacilityModal({ area, groupTitle, slides, labels, equipmentLabels, onClose }) {
  const ref = useRef(null)
  const open = Boolean(area)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  useScrollLock(open)

  // Bấm ra vùng nền: click trên ::backdrop có target chính là <dialog>.
  const handleClick = (event) => {
    if (event.target === ref.current) onClose()
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={handleClick}
      aria-labelledby={TITLE_ID}
      // Bề rộng cố định: dialog co theo nội dung, mà khu một ảnh với khu bảy ảnh phải cùng khung.
      className="w-full max-w-[min(960px,calc(100vw-32px))]"
    >
      {area && (
        <div className="relative flex max-h-[calc(100dvh-48px)] flex-col overflow-hidden rounded-card-sm bg-white shadow-ambient-lift">
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="absolute top-4 right-4 z-20 inline-flex size-10 cursor-pointer items-center justify-center rounded-pill bg-wash text-ink transition-colors duration-200 ease-[var(--ease-out-soft)] hover:bg-ash/50"
          >
            <CloseIcon />
          </button>

          <div className="flex flex-col gap-6 overflow-y-auto px-5 py-6 md:px-8 md:py-8">
            <header className="flex flex-col items-start gap-3 pr-12">
              {groupTitle && <Pill tone="wash">{groupTitle}</Pill>}
              <h2 id={TITLE_ID} className="text-heading-lg text-ink">
                {area.title}
              </h2>
              <p className="max-w-[640px] text-body-sm text-graphite">{area.description}</p>
            </header>

            {slides.length > 0 ? (
              // `key` theo khu: mở khu khác thì carousel về slide đầu.
              <Coverflow key={area.id} slides={slides} labels={labels} label={area.title}>
                {(slide) => (
                  <SlideCaption key={slide.key} slide={slide} labels={labels} equipmentLabels={equipmentLabels} />
                )}
              </Coverflow>
            ) : (
              labels.empty && (
                <p className="rounded-image-sm bg-wash px-5 py-10 text-center text-body-sm text-graphite">
                  {labels.empty}
                </p>
              )
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}

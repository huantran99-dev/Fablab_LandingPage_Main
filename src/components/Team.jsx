import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeftIcon, ArrowRightIcon } from '../assets/icons/Icons'
import { useAutoScroll } from '../hooks/useAutoScroll'
import { useT } from '../i18n/context'
import { initialsOf } from '../lib/initials'
import { Pill } from './ui/Pill'
import { Reveal } from './ui/Reveal'
import { RoundButton } from './ui/RoundButton'
import { Section, SectionHeading } from './ui/Section'
import { opposite } from '../lib/pageSections'

/** Sắc nền luân phiên cho avatar chữ cái, để các ô không ảnh không bị đơn điệu. */
const INITIAL_TONES = ['bg-signal', 'bg-ember', 'bg-leaf']

/**
 * Ba cỡ avatar: thẻ trên dải, thẻ riêng của người phụ trách, và popup.
 *
 * Ảnh nguồn 240px: cỡ popup (128px) vẫn đủ nét ở màn hình mật độ 1,5×, hơi mềm ở 2×.
 * Phóng to nữa là phải xuất lại ảnh trước, đừng chỉ đổi con số ở đây.
 */
const AVATAR_SIZES = {
  sm: { box: 'size-16 sm:size-20', text: 'text-subheading' },
  lg: { box: 'size-24 sm:size-28', text: 'text-heading-sm' },
  xl: { box: 'size-32', text: 'text-heading-lg' },
}

/** Mặt nạ làm mờ hai mép để dải trông như chạy vô tận thay vì bị cắt cụt. */
const EDGE_FADE = 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)'

/** Rê chuột vào thẻ chừng này (ms) mới mở popup — lướt ngang qua dải thì không nháy. */
const HOVER_OPEN_MS = 120
/** Rời thẻ chừng này (ms) mới đóng — đủ để đưa chuột từ thẻ lên popup (WCAG 1.4.13). */
const HOVER_CLOSE_MS = 160
/** Bề rộng popup (px) — khớp `w-72` bên dưới, dùng để kẹp popup trong màn hình. */
const POPUP_WIDTH = 288
/** Khoảng trống phía trên dành cho navbar dính (px): không đủ chỗ thì popup lật xuống dưới. */
const HEADER_ROOM = 96

/**
 * Avatar thành viên: ảnh thật nếu có, còn không thì chữ cái đầu.
 *
 * Hiện 14/15 người có ảnh; còn thiếu Hoàng Ngọc Phương.
 *
 * Dựng chữ cái đầu là cách trung thực duy nhất — gán ảnh người khác hoặc ảnh
 * stock vào một người có thật thì thành bịa danh tính.
 */
function Avatar({ member, index, photoAlt, size = 'sm' }) {
  const photo = member.image
  const { box, text } = AVATAR_SIZES[size]

  if (photo) {
    return (
      <img
        src={photo.url}
        width={photo.width}
        height={photo.height}
        alt={photoAlt.replace('{name}', member.name)}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`${box} shrink-0 rounded-pill object-cover`}
      />
    )
  }

  return (
    <span
      className={`inline-flex ${box} ${text} shrink-0 items-center justify-center rounded-pill font-display font-bold text-white ${INITIAL_TONES[index % INITIAL_TONES.length]}`}
      aria-hidden="true"
    >
      {initialsOf(member.name)}
    </span>
  )
}

/**
 * Thẻ riêng của người phụ trách, đứng trên hai dải chạy.
 *
 * Đứng yên chứ không trôi theo dải: một người mà cứ trôi qua trôi lại thì không
 * đọc kịp, và cũng mất luôn ý nghĩa "tách riêng" mà thẻ này sinh ra để làm.
 */
function LeadCard({ member, photoAlt }) {
  return (
    <article className="mx-auto flex max-w-[560px] flex-col items-center gap-5 rounded-card-sm border border-ash/60 bg-white p-6 text-center shadow-ambient sm:flex-row sm:gap-6 sm:p-8 sm:text-left">
      <Avatar member={member} index={0} photoAlt={photoAlt} size="lg" />
      <span className="flex flex-col items-center gap-2 sm:items-start">
        <span className="font-display text-heading-sm font-bold text-ink">{member.name}</span>
        <Pill tone="signal">{member.role}</Pill>
        <span className="text-caption text-steel">{member.education}</span>
      </span>
    </article>
  )
}

/**
 * Thẻ một thành viên trên dải — là NÚT: rê chuột, focus bàn phím hay chạm đều mở popup.
 *
 * Bề rộng cố định và lề phải nằm TRÊN THẺ chứ không dùng `gap` trên track: với
 * `gap`, bản sao thứ hai lệch đi đúng nửa khoảng cách nên vòng lặp có mối nối
 * nhìn thấy được. Lề trên từng thẻ thì hai bản sao rộng bằng nhau tuyệt đối.
 *
 * Thẻ nới rộng ở `sm` trở lên để bù chỗ cho avatar to hơn. Ở mobile giữ nguyên
 * 320px — rộng hơn nữa là thẻ không bao giờ lọt trọn trong màn hình 375px — nên
 * khoảng cách trong thẻ phải thu lại, kẻo dòng học vấn dài nhất bị cắt. Chữ bị cắt
 * thì popup hiện đủ; trình đọc màn hình vẫn đọc đủ ngay trên thẻ.
 *
 * Viền focus vẽ BÊN TRONG thẻ (`ring-inset`): khung cuộn cắt mọi thứ tràn ra ngoài.
 */
function MemberCard({ member, index, photoAlt, copy, active, handlers }) {
  return (
    <button
      type="button"
      data-scroll-item
      data-member-key={handlers.key}
      tabIndex={copy ? -1 : undefined}
      aria-expanded={copy ? undefined : active}
      onPointerEnter={handlers.onPointerEnter}
      onPointerLeave={handlers.onPointerLeave}
      onFocus={handlers.onFocus}
      onBlur={handlers.onBlur}
      onClick={handlers.onClick}
      className={[
        'mr-6 flex w-[320px] shrink-0 cursor-pointer items-center gap-3 rounded-card-sm border bg-white p-4 text-left outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-signal sm:w-[380px] sm:gap-4',
        active ? 'border-signal' : 'border-ash/60 hover:border-signal/50',
      ].join(' ')}
    >
      <Avatar member={member} index={index} photoAlt={photoAlt} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-body-sm font-medium text-ink">{member.name}</span>
        <span className="truncate text-caption text-steel">{member.role}</span>
        <span className="truncate text-caption text-signal">{member.education}</span>
      </span>
    </button>
  )
}

/**
 * Một hàng lướt được. Khung cuộn + tự trôi do `useAutoScroll` lo; ở đây chỉ dựng danh sách
 * LẶP ĐÚNG HAI LẦN (vòng lặp không mối nối). Bản sao thứ hai mang `aria-hidden` và thẻ trong
 * đó ra khỏi thứ tự Tab — screen reader và bàn phím chỉ gặp mỗi người một lần.
 */
function ScrollRow({ members, offset, photoAlt, viewportProps, cardHandlers, openKey }) {
  const cards = (copy) =>
    members.map((member, index) => {
      const handlers = cardHandlers(member, offset + index, copy)
      return (
        <MemberCard
          key={member.id}
          member={member}
          index={offset + index}
          photoAlt={photoAlt}
          copy={copy}
          active={openKey === handlers.key}
          handlers={handlers}
        />
      )
    })

  return (
    <div
      {...viewportProps}
      className="cursor-grab overflow-x-auto overscroll-x-contain select-none [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      style={{ maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE }}
    >
      <div className="flex w-max">
        {cards(false)}
        <span className="flex" aria-hidden="true">
          {cards(true)}
        </span>
      </div>
    </div>
  )
}

/**
 * Popup của một thành viên: ảnh lớn, họ tên, chức danh, học vấn ĐỦ (trên thẻ đang bị cắt).
 *
 * Vẽ qua portal vào `<body>`, `position: fixed`: khung cuộn của dải cắt mọi thứ tràn ra
 * ngoài, và `Reveal` bọc ngoài đặt `transform` — mà `transform` biến tổ tiên thành khung
 * chứa của con `fixed` (cùng bẫy drawer navbar ở CLAUDE.md).
 *
 * `aria-hidden`: popup chỉ nhắc lại chữ đã có trên thẻ — trình đọc màn hình đọc thẻ là đủ.
 * Vị trí ghi thẳng lên `style` mỗi khung hình (không state): trang cuộn hay dải bị kéo thì
 * popup bám theo thẻ. Ưu tiên phía TRÊN thẻ; sát navbar thì lật xuống dưới.
 */
function MemberPopup({ open, photoAlt, onPointerEnter, onPointerLeave }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const popup = ref.current
    if (!popup) return
    let frame = 0
    const place = () => {
      const rect = open.anchor.getBoundingClientRect()
      const height = popup.offsetHeight
      const left = Math.min(Math.max(12, rect.left + rect.width / 2 - POPUP_WIDTH / 2), window.innerWidth - POPUP_WIDTH - 12)
      const above = rect.top - height - 12
      popup.style.left = `${left}px`
      popup.style.top = `${above >= HEADER_ROOM ? above : rect.bottom + 12}px`
      popup.style.visibility = 'visible'
      frame = requestAnimationFrame(place)
    }
    place()
    return () => cancelAnimationFrame(frame)
  }, [open])

  const { member, index } = open
  return createPortal(
    <div
      ref={ref}
      aria-hidden="true"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="animate-rise fixed z-[45] flex w-72 flex-col items-center gap-3 rounded-card-sm border border-ash/60 bg-white p-6 text-center shadow-ambient"
      style={{ visibility: 'hidden', left: 0, top: 0 }}
    >
      <Avatar member={member} index={index} photoAlt={photoAlt} size="xl" />
      <span className="font-display text-heading-sm font-bold text-ink">{member.name}</span>
      <Pill tone="signal" wrap>
        {member.role}
      </Pill>
      <span className="text-body-sm text-graphite">{member.education}</span>
    </div>,
    document.body,
  )
}

/** `side`: chiều trượt của tiêu đề, App tính theo các khối đang hiện (pageSections.js). */
export function Team({ side = 'right' }) {
  const t = useT()

  // Người được đánh dấu `lead` tách ra thẻ riêng; phần còn lại mới lên dải chạy.
  // Lọc theo cờ trong dữ liệu chứ không viết cứng `id` — đổi người phụ trách thì
  // không phải sửa component.
  const lead = t.team.members.find((member) => member.lead)
  const members = t.team.members.filter((member) => !member.lead)

  // Chia đôi, hàng trên nhiều hơn khi lẻ. Tính từ dữ liệu chứ không viết cứng —
  // thêm hay bớt người thì hai hàng tự cân lại.
  const half = Math.ceil(members.length / 2)
  const rows = [members.slice(0, half), members.slice(half)]

  // Popup đang mở: `{ key, member, index, anchor }`. Khoá theo từng THẺ (hàng · bản sao ·
  // id), vì một người hiện hai lần trên dải.
  const [open, setOpen] = useState(null)
  const timer = useRef(0)
  const later = (fn, ms) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(fn, ms)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  // Hai hàng chạy ngược chiều nhau (cùng tốc độ marquee cũ: 6 giây mỗi người). Popup mở
  // thì cả hai hàng đứng, kẻo thẻ đang xem trôi đi dưới popup.
  const paused = open !== null
  const scrollers = [
    useAutoScroll({ secondsPerCopy: Math.max(rows[0].length, 1) * 6, direction: 1, paused }),
    useAutoScroll({ secondsPerCopy: Math.max(rows[1].length, 1) * 6, direction: -1, paused }),
  ]

  // Đóng bằng Esc (WCAG 1.4.13), hoặc chạm ra ngoài thẻ / popup (điện thoại không có "rời chuột").
  useEffect(() => {
    if (!open) return
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(null)
    }
    const onDown = (event) => {
      if (event.pointerType === 'mouse') return
      if (!event.target.closest(`[data-member-key="${open.key}"]`)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const cardHandlers = (rowIndex) => (member, index, copy) => {
    const key = `${rowIndex}-${copy ? 1 : 0}-${member.id}`
    const payload = (anchor) => ({ key, member, index, anchor })
    return {
      key,
      onPointerEnter: (event) => {
        if (event.pointerType !== 'mouse') return
        const anchor = event.currentTarget
        later(() => setOpen(payload(anchor)), HOVER_OPEN_MS)
      },
      onPointerLeave: (event) => {
        if (event.pointerType === 'mouse') later(() => setOpen(null), HOVER_CLOSE_MS)
      },
      onFocus: (event) => {
        if (event.target.matches(':focus-visible')) {
          clearTimeout(timer.current)
          setOpen(payload(event.currentTarget))
        }
      },
      onBlur: () => later(() => setOpen(null), 0),
      // Chuột: đã mở bằng rê, bấm thì giữ mở. Chạm / Enter: bấm lần nữa là đóng.
      onClick: (event) => {
        clearTimeout(timer.current)
        const anchor = event.currentTarget
        if (event.nativeEvent.pointerType === 'mouse') setOpen(payload(anchor))
        else setOpen((current) => (current?.key === key ? null : payload(anchor)))
      },
    }
  }

  // Thiếu nhãn (database chưa áp migration 030) thì không vẽ nút — dải vẫn vuốt / kéo được.
  const arrows = Boolean(t.team.previous && t.team.next) && members.length > 1
  const step = (dir) => scrollers.forEach((scroller) => scroller.step(dir))

  return (
    <Section id="team">
      <SectionHeading
        eyebrow={t.team.eyebrow}
        title={t.team.title}
        description={t.team.description}
        align="center"
        from={side}
      />

      {lead && (
        <Reveal className="mt-14">
          <LeadCard member={lead} photoAlt={t.team.photoAlt} />
        </Reveal>
      )}

      {/* Hai hàng chạy ngược chiều nhau: mắt bắt được ngay đây là hai dải riêng
          biệt chứ không phải một khối trôi đều. */}
      <Reveal from={opposite(side)} className="mt-12 flex flex-col gap-6">
        {rows.map(
          (row, index) =>
            row.length > 0 && (
              <ScrollRow
                key={index}
                members={row}
                offset={index * half}
                photoAlt={t.team.photoAlt}
                viewportProps={scrollers[index].viewportProps}
                cardHandlers={cardHandlers(index)}
                openKey={open?.key}
              />
            ),
        )}
      </Reveal>

      {arrows && (
        <Reveal className="mt-8 flex justify-center gap-3">
          <RoundButton label={t.team.previous} onClick={() => step(-1)}>
            <ArrowLeftIcon />
          </RoundButton>
          <RoundButton label={t.team.next} onClick={() => step(1)}>
            <ArrowRightIcon />
          </RoundButton>
        </Reveal>
      )}

      {open && (
        <MemberPopup
          open={open}
          photoAlt={t.team.photoAlt}
          onPointerEnter={() => clearTimeout(timer.current)}
          onPointerLeave={() => later(() => setOpen(null), HOVER_CLOSE_MS)}
        />
      )}
    </Section>
  )
}

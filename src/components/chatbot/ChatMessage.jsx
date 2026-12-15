import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon, TicketIcon } from '../../assets/icons/Icons'
import { Button } from '../ui/Button'
import { Pill } from '../ui/Pill'

/**
 * Một tin trong khung trợ lý ảo. Tin của bot nhận `reply` đã tính sẵn (lib/chatbot/answer.js):
 * chữ, dòng liên hệ, thẻ kết quả, "còn N mục khác", nút dẫn đường.
 *
 * Thẻ KHÔNG dùng heading: cả khung là một `role="log"`, chèn h3 vào đó làm outline của trang
 * thêm hàng chục mục rác. Tên thẻ là chữ đậm.
 */
const FACT_ICONS = { clock: ClockIcon, map: MapPinIcon, ticket: TicketIcon, phone: PhoneIcon, mail: MailIcon }

function ActionLink({ action, onAction }) {
  const external = /^https?:/.test(action.href)
  const anchor = action.href.startsWith('#')
  return (
    <Button
      href={action.href}
      size="sm"
      wrap
      variant={action.primary ? 'filled' : 'ghost'}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onClick={
        anchor
          ? (event) => {
              event.preventDefault()
              onAction(action)
            }
          : undefined
      }
    >
      {action.label}
    </Button>
  )
}

/** Hàng nút dẫn đường. Link neo trỏ vào khối đang tắt thì bỏ (`isLive`). */
export function ChatActions({ actions, onAction, isLive }) {
  const shown = actions.filter((action) => action.label && (action.type !== 'link' || isLive(action.href)))
  if (shown.length === 0) return null
  return (
    <div className="flex flex-wrap gap-2">
      {shown.map((action, index) =>
        action.type === 'link' ? (
          <ActionLink key={`${action.href}-${index}`} action={action} onAction={onAction} />
        ) : (
          <Button
            key={`${action.type}-${action.id ?? action.courseId ?? index}`}
            type="button"
            size="sm"
            wrap
            variant={action.primary ? 'filled' : 'ghost'}
            onClick={() => onAction(action)}
          >
            {action.label}
          </Button>
        ),
      )}
    </div>
  )
}

function ChatCard({ card, onAction, isLive }) {
  const image = card.image?.url ? card.image : null
  return (
    <li className="flex gap-3 rounded-[20px] border border-ash/70 bg-white p-3">
      {image && (
        <img
          src={image.url}
          width={image.width}
          height={image.height}
          alt=""
          loading="lazy"
          decoding="async"
          className={[
            'size-16 shrink-0 bg-wash',
            card.round ? 'rounded-pill object-cover' : 'rounded-xl',
            !card.round && (card.contain ? 'object-contain p-1' : 'object-cover'),
          ]
            .filter(Boolean)
            .join(' ')}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {card.badge && (
          <span>
            <Pill tone="signal">{card.badge}</Pill>
          </span>
        )}
        <p className="font-display text-body-sm font-semibold text-ink">{card.title}</p>
        {card.subtitle && <p className="text-caption text-graphite">{card.subtitle}</p>}
        {card.text && <p className="text-caption text-graphite">{card.text}</p>}
        {card.facts.length > 0 && (
          <ul className="flex flex-col gap-1">
            {card.facts.map((fact) => {
              const Icon = FACT_ICONS[fact.icon]
              return (
                <li key={fact.icon} className="flex items-start gap-1.5 text-caption text-graphite">
                  {Icon && <Icon size={14} className="mt-0.5 shrink-0 text-signal" />}
                  <span>{fact.text}</span>
                </li>
              )
            })}
          </ul>
        )}
        {card.actions.length > 0 && (
          <div className="pt-1">
            <ChatActions actions={card.actions} onAction={onAction} isLive={isLive} />
          </div>
        )}
      </div>
    </li>
  )
}

/** Tin của khách: bong bóng nền signal, sát phải. */
export function UserMessage({ text, you }) {
  return (
    <div className="chat-in flex justify-end">
      <p className="max-w-[85%] rounded-[20px] rounded-br-md bg-signal px-4 py-2.5 text-body-sm break-words whitespace-pre-wrap text-on-signal">
        <span className="sr-only">{you}: </span>
        {text}
      </p>
    </div>
  )
}

/** Tin của bot: bong bóng nền kem sát trái, rồi tới dòng liên hệ / thẻ / nút. */
export function BotMessage({ reply, name, onAction, isLive, children }) {
  return (
    <div className="chat-in flex flex-col gap-3">
      <div className="max-w-[92%] rounded-[20px] rounded-bl-md bg-wash px-4 py-3 text-body-sm text-ink">
        <span className="sr-only">{name}: </span>
        <span className="whitespace-pre-line">{reply.text}</span>
        {reply.lines.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1.5">
            {reply.lines.map((line) => {
              const Icon = FACT_ICONS[line.icon]
              return (
                <li key={line.icon} className="flex items-start gap-2 text-graphite">
                  {Icon && <Icon size={16} className="mt-0.5 shrink-0 text-signal" />}
                  {line.href ? (
                    <a href={line.href} className="break-all text-signal underline underline-offset-2">
                      {line.text}
                    </a>
                  ) : (
                    <span>{line.text}</span>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {reply.cards.length > 0 && (
        <ul className="flex flex-col gap-2">
          {reply.cards.map((card) => (
            <ChatCard key={card.key} card={card} onAction={onAction} isLive={isLive} />
          ))}
        </ul>
      )}
      {reply.more && <p className="px-1 text-caption text-graphite">{reply.more}</p>}
      <ChatActions actions={reply.actions} onAction={onAction} isLive={isLive} />
      {children}
    </div>
  )
}

/** "Đang trả lời…": ba chấm nhún, chữ cho trình đọc màn hình. */
export function ThinkingMessage({ label }) {
  return (
    <div className="chat-in flex">
      <p className="inline-flex items-center gap-1 rounded-[20px] rounded-bl-md bg-wash px-4 py-3.5">
        <span className="sr-only">{label}</span>
        <span className="chat-dot size-1.5 rounded-pill bg-signal" aria-hidden="true" />
        <span className="chat-dot size-1.5 rounded-pill bg-signal" aria-hidden="true" />
        <span className="chat-dot size-1.5 rounded-pill bg-signal" aria-hidden="true" />
      </p>
    </div>
  )
}

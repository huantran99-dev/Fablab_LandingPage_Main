import { ArrowRightIcon } from '../assets/icons/Icons'
import { useT } from '../i18n/context'
import { eventRegister } from '../lib/activities'
import { track } from '../lib/track'
import { useActions } from './actions/ActionContext'
import { useRegister } from './register/RegisterContext'
import { Button } from './ui/Button'

/**
 * Nút "Đăng ký cuộc thi / Workshop / hội thảo" của một hoạt động — thẻ Sự kiện, banner Cuộc
 * thi và chân popup chi tiết đều vẽ qua đây. Mở gì là do admin chọn cho từng hoạt động (API
 * 30), luật ở `eventRegister`:
 *
 *   event  form đăng ký sự kiện có sẵn, chọn sẵn hoạt động này
 *   form   form tự tạo — bài gửi ghi kèm hoạt động (`eventId`)
 *   link   trang ngoài (Google Form…), mở tab mới
 *
 * Nguồn ghi vào lượt đăng ký / bài gửi luôn là `events` (dashboard: "Section Hoạt động"); nút
 * nào được bấm thì phân biệt bằng `ctaId` của `cta_click`. `onBefore` chạy trong CÙNG lượt
 * bấm — popup chi tiết đóng rồi form mới mở (thứ tự dialog trong App lo phần trả focus).
 *
 * Không vẽ được (đóng đăng ký, form đã đóng / xoá, loại không có nhãn) thì trả `null`.
 */
export function EventRegisterButton({ item, ctaId, onBefore, arrow = false, ...buttonProps }) {
  const t = useT()
  const { openEventRegister } = useRegister()
  const { openForm } = useActions()
  const register = eventRegister(t, item)
  if (!register) return null

  const content = (
    <>
      {register.label}
      {arrow && <ArrowRightIcon />}
    </>
  )

  if (register.action === 'link') {
    return (
      <Button
        {...buttonProps}
        href={register.href}
        target="_blank"
        rel="noreferrer"
        onClick={() => {
          track('cta_click', ctaId)
          onBefore?.()
        }}
      >
        {content}
      </Button>
    )
  }

  return (
    <Button
      {...buttonProps}
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        track('cta_click', ctaId)
        onBefore?.()
        if (register.action === 'form') openForm(register.formId, 'events', item.id)
        else openEventRegister(item.id, 'events')
      }}
    >
      {content}
    </Button>
  )
}

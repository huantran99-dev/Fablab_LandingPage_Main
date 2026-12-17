import { isExternal } from './actions'

/**
 * Nút đăng ký của một hoạt động ("Đăng ký cuộc thi / Workshop / hội thảo"), hoặc `null` khi
 * KHÔNG vẽ nút. Dùng chung cho thẻ Sự kiện, banner Cuộc thi, popup chi tiết và FabBot — các chỗ
 * phải cùng một luật, và cùng luật máy chủ dùng để nhận / từ chối lượt gửi
 * (server/routes/public.write.js):
 *
 * - loại của mục có nhãn trong `activities.registerCta` (loại `partnership` cố ý không có);
 * - mục không bật "Đóng đăng ký" (`registerClosed`);
 * - và đích còn dùng được, theo `registerAction` (từ API 30, admin chọn cho từng hoạt động):
 *     vắng   form đăng ký sự kiện có sẵn — cần chữ của form (`register.event`): bản lịch sử cũ
 *            khôi phục lại thì không có, và nút mở ra một form thiếu chữ còn tệ hơn không có nút;
 *     form   form tự tạo `formId` — còn trong `forms.items` và không đóng nhận;
 *     link   trang ngoài `registerUrl` (Google Form…) — https, mở tab mới.
 *
 * Trả `{ label, action: 'event' | 'form' | 'link', formId?, href? }`.
 */
export function eventRegister(t, item) {
  if (!item || item.registerClosed) return null
  const label = t.activities?.registerCta?.[item.kind]
  if (!label) return null

  if (item.registerAction === 'link') {
    return isExternal(item.registerUrl) ? { label, action: 'link', href: item.registerUrl } : null
  }
  if (item.registerAction === 'form') {
    const form = t.forms?.items?.find((entry) => entry.id === item.formId)
    return form && !form.closed ? { label, action: 'form', formId: form.id } : null
  }
  return t.register?.event ? { label, action: 'event' } : null
}

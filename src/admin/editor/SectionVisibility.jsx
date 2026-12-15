import { Alert } from '../ui/Alert'
import { Card } from '../ui/Card'
import { Switch } from '../ui/Field'

/** Bỏ khoá cờ (bật lại) — vắng khoá = hiện, giữ đúng hình dạng bản seed. */
function without(dict, flag) {
  const { [flag]: _flag, ...rest } = dict
  return rest
}

/**
 * Công tắc hiện / ẩn — hai nơi dùng:
 *
 * - Một khối của trang (descriptor có `toggleable: true`): cờ `hidden`, nhãn mặc định ở dưới.
 * - Thứ không phải khối trang mà vẫn tắt được (descriptor có `visibility`, vd. trợ lý ảo:
 *   `{ flag: 'disabled', label, description, warning }`).
 *
 * Ghi `<cờ>: true` vào CẢ HAI bản trong bản nháp — một công tắc, không có chuyện tiếng Việt
 * ẩn còn tiếng Anh hiện (máy chủ cũng chặn, invariants). Chỉ áp khi bấm Lưu, nên "Bỏ thay đổi"
 * huỷ được như mọi chỉnh sửa khác.
 */
export function SectionVisibility({ sectionKey, draft, onChangeDraft, visibility = null }) {
  const flag = visibility?.flag ?? 'hidden'
  const shown = draft.vi?.[flag] !== true

  const setShown = (next) => {
    onChangeDraft({
      ...draft,
      vi: next ? without(draft.vi, flag) : { ...draft.vi, [flag]: true },
      en: next ? without(draft.en, flag) : { ...draft.en, [flag]: true },
    })
  }

  return (
    <Card title="Hiển thị">
      <div className="space-y-4">
        <Switch
          id={`${sectionKey}-visible`}
          checked={shown}
          onChange={setShown}
          label={visibility?.label ?? 'Hiện section này trên trang công khai'}
          description={visibility?.description ?? 'Tắt để tạm ẩn khối khỏi trang mà không xoá nội dung. Bấm Lưu để áp dụng.'}
        />
        {!shown && (
          <Alert tone="warning" title={visibility?.warningTitle ?? 'Section đang ẩn'}>
            {visibility?.warning ??
              'Link trong menu, footer và các nút trỏ tới khối này cũng tự ẩn theo. Nội dung vẫn giữ nguyên — bật lại là hiện như cũ.'}
            {sectionKey === 'hero' && ' Trang sẽ bắt đầu thẳng từ khối kế tiếp.'}
          </Alert>
        )}
      </div>
    </Card>
  )
}

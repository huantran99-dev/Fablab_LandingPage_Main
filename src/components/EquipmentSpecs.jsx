/**
 * Bảng thông số kỹ thuật của một máy (tách từ EquipmentModal cũ, API 27 — giờ hiện dưới slide
 * ảnh máy trong popup khu vực).
 *
 * `specs` ĐƯỢC rỗng: trang gốc không công bố thông số cho ba máy điện tử — nói thẳng bằng
 * câu `noSpecs`, không bịa.
 */
export function EquipmentSpecs({ id, specs, labels }) {
  if (!specs?.length) {
    return (
      <p id={id} className="rounded-image-sm bg-butter px-5 py-4 text-body-sm text-graphite">
        {labels.noSpecs}
      </p>
    )
  }
  return (
    <section id={id} className="flex flex-col gap-3">
      <h4 className="text-heading-sm text-ink">{labels.specsTitle}</h4>
      {/* Hai cột từ `sm`: nhãn trái, giá trị phải. Màn hẹp thì xếp chồng để giá trị dài
          (công nghệ in của Form 3) không bị bóp. */}
      <dl className="divide-y divide-ash/60 overflow-hidden rounded-image-sm border border-ash/60">
        {specs.map((spec) => (
          <div key={spec.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
            <dt className="text-caption font-medium text-steel">{spec.label}</dt>
            <dd className="text-body-sm text-ink">{spec.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

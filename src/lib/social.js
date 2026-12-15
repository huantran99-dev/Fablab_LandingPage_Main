/**
 * Kênh mạng xã hội hiện thành nút tròn nổi ở góc phải (SocialFloat.jsx). Tách khỏi component để
 * dùng lại được mà không vướng luật `only-export-components` của oxlint.
 */
export const FLOAT_CHANNEL_IDS = ['facebook', 'zalo']

export function floatChannels(t) {
  return (t.footer?.social?.items ?? []).filter(
    (item) => FLOAT_CHANNEL_IDS.includes(item.id) && item.href && item.href !== '#',
  )
}

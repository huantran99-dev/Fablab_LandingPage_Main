-- 031: nút Facebook / Zalo nổi ở góc phải trang (người dùng yêu cầu 2026-12-10).
-- Nút nổi đọc `footer.social.items` (cùng danh sách với cột "Kết nối" ở footer), nên chỉ cần
-- thêm kênh Zalo vào CUỐI danh sách. Facebook trong database đã có link thật — không đụng.
-- Chốt theo TỪNG dòng: có `social.items` và chưa có mục id `zalo` (admin đã tự thêm thì giữ).
-- Mỗi câu chạm một dòng (`rev` +1 → +2 cho section). Chạy lại không đổi gì.

UPDATE section
   SET json = json_insert(json, '$.social.items[#]',
                          json_object('id', 'zalo', 'label', 'Zalo', 'href', 'https://zalo.me/0941844226')),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'footer' AND locale = 'vi'
   AND json_type(json, '$.social.items') = 'array'
   AND NOT EXISTS (SELECT 1 FROM json_each(section.json, '$.social.items') s
                    WHERE json_extract(s.value, '$.id') = 'zalo');

UPDATE section
   SET json = json_insert(json, '$.social.items[#]',
                          json_object('id', 'zalo', 'label', 'Zalo', 'href', 'https://zalo.me/0941844226')),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'footer' AND locale = 'en'
   AND json_type(json, '$.social.items') = 'array'
   AND NOT EXISTS (SELECT 1 FROM json_each(section.json, '$.social.items') s
                    WHERE json_extract(s.value, '$.id') = 'zalo');

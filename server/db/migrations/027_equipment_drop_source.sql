-- 027: bỏ link "Xem trang thiết bị của FabLab" trong popup thông số thiết bị (2026-12-07,
--      theo yêu cầu sau góp ý QA). Component không vẽ link nữa; descriptor bỏ hai ô — để lại
--      khoá trong database thì dashboard không có ô sửa và check:admin báo lỗi (cùng tiền lệ
--      `joinMember` ở 024). Schema giữ `source` / `sourceUrl` dạng TUỲ CHỌN để khôi phục bản
--      lịch sử cũ vẫn hợp lệ.
-- Mỗi ngôn ngữ một câu UPDATE (`rev` +1 mỗi câu → +2 cho section), chốt theo TỪNG dòng bằng
-- "còn khoá cũ": chạy lại không đổi gì.

UPDATE section
   SET json = json_remove(json, '$.source', '$.sourceUrl'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'equipment' AND locale = 'vi'
   AND (json_type(json, '$.source') IS NOT NULL OR json_type(json, '$.sourceUrl') IS NOT NULL);

UPDATE section
   SET json = json_remove(json, '$.source', '$.sourceUrl'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'equipment' AND locale = 'en'
   AND (json_type(json, '$.source') IS NOT NULL OR json_type(json, '$.sourceUrl') IS NOT NULL);

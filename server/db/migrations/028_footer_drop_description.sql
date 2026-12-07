-- 028: bỏ câu mô tả dưới logo ở chân trang ("Xưởng chế tạo số của Đại học Quốc tế Miền
--      Đông — mở cho giáo dục, nghiên cứu và khởi nghiệp.", 2026-12-07, người dùng yêu cầu).
--      Component không vẽ nữa; descriptor bỏ ô — để lại khoá thì dashboard không có ô sửa và
--      check:admin báo lỗi (cùng tiền lệ 024 `joinMember`, 027 `equipment.source`). Schema giữ
--      `description` dạng TUỲ CHỌN để khôi phục bản lịch sử cũ vẫn hợp lệ.
-- Mỗi ngôn ngữ một câu UPDATE (`rev` +1 mỗi câu → +2 cho section), chốt theo TỪNG dòng bằng
-- "còn khoá": chạy lại không đổi gì.

UPDATE section
   SET json = json_remove(json, '$.description'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'footer' AND locale = 'vi'
   AND json_type(json, '$.description') IS NOT NULL;

UPDATE section
   SET json = json_remove(json, '$.description'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'footer' AND locale = 'en'
   AND json_type(json, '$.description') IS NOT NULL;

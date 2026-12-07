-- 029: nhãn nút về đầu trang `nav.backToTop` (2026-12-07, người dùng yêu cầu thêm nút ở góc
--      dưới-phải). Trình đọc màn hình đọc nhãn này; component không vẽ nút khi thiếu nhãn.
--      Schema để khoá TUỲ CHỌN để khôi phục bản lịch sử cũ vẫn hợp lệ.
-- Mỗi ngôn ngữ một câu UPDATE (`rev` +1 mỗi câu → +2 cho section), chốt theo TỪNG dòng bằng
-- "chưa có khoá": chạy lại không đổi gì, và không ghi đè chữ admin đã sửa.

UPDATE section
   SET json = json_set(json, '$.backToTop', 'Lên đầu trang'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'vi'
   AND json_type(json, '$.backToTop') IS NULL;

UPDATE section
   SET json = json_set(json, '$.backToTop', 'Back to top'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'en'
   AND json_type(json, '$.backToTop') IS NULL;

-- 038: lời nhắc theo khối của trợ lý ảo, `chatbot.nudges` (2026-12-15, API 29). Người dùng muốn
--      FabBot "có nhiều animation gây chú ý": khi khách xem tới một khối, bong bóng cạnh nút mở
--      nói một câu hợp với khối đó (mỗi khối một lần mỗi phiên — src/components/chatbot/useAttention.js).
--      Chữ giống hệt `chatbot.nudges` ở src/i18n/vi.js / en.js. Schema để khoá TUỲ CHỌN nên bản
--      lịch sử cũ vẫn hợp lệ.
-- Mỗi ngôn ngữ một câu UPDATE (`rev` +1 mỗi câu → +2 cho section), chốt theo TỪNG dòng bằng
-- "chưa có khoá": chạy lại không đổi gì, không ghi đè chữ admin đã sửa. Database trống (chưa
-- seed) thì không có dòng `chatbot` nào nên câu UPDATE không chạm gì — seed lấy thẳng từ i18n.

UPDATE section
   SET json = json_set(json, '$.nudges', json_object(
         'facilities', 'Muốn biết FabLab có những máy gì? Hỏi mình nhé!',
         'projects', 'Tò mò về các dự án ở FabLab? Mình kể cho nghe!',
         'courses', 'Chưa biết chọn khóa nào? Mình gợi ý theo cấp học!',
         'activities', 'Muốn xem sự kiện, workshop của FabLab? Hỏi mình nhé!',
         'team', 'Cần tìm ai trong đội ngũ? Mình chỉ cho!',
         'contact', 'Cần hotline hay địa chỉ? Mình có ngay!'
       )),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'chatbot' AND locale = 'vi'
   AND json_type(json, '$.nudges') IS NULL;

UPDATE section
   SET json = json_set(json, '$.nudges', json_object(
         'facilities', 'Wondering what machines we have? Just ask me!',
         'projects', 'Curious about our projects? I can tell you more!',
         'courses', 'Not sure which course to pick? I can suggest one by school level!',
         'activities', 'Want to see our events and workshops? Just ask me!',
         'team', 'Looking for someone on the team? I''ll point the way!',
         'contact', 'Need our hotline or address? I''ve got it!'
       )),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'chatbot' AND locale = 'en'
   AND json_type(json, '$.nudges') IS NULL;

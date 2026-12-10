-- 033: tiêu đề section Thiết bị → "Không gian sáng tạo và học tập" (người dùng đổi 2026-12-10,
-- ngay sau 032). Database thật đã chạy 032 với tiêu đề cũ "Hai không gian sáng tạo: FabLab
-- và STEM Lab", nên đổi bằng migration riêng; 032 đã được sinh lại với tiêu đề mới cho database
-- chưa chạy nó (khi đó câu dưới không khớp gì).
-- Chốt theo TỪNG dòng: chỉ khi tiêu đề còn nguyên văn của 032 (admin đã tự sửa thì giữ).
-- `rev` +1 mỗi ngôn ngữ. Chạy lại không đổi gì.

UPDATE section
   SET json = json_set(json, '$.title', 'Không gian sáng tạo và học tập'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'facilities' AND locale = 'vi'
   AND json_extract(json, '$.title') = 'Hai không gian sáng tạo: FabLab và STEM Lab';

UPDATE section
   SET json = json_set(json, '$.title', 'A space to create and learn'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'facilities' AND locale = 'en'
   AND json_extract(json, '$.title') = 'Two spaces to make and learn: FabLab and STEM Lab';

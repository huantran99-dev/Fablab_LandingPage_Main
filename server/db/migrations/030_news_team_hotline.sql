-- 030: ba yêu cầu của người dùng ngày 2026-12-10.
--   1. Khối "Sự kiện & hội thảo" của section Hoạt động đổi tên thành "Tin tức và sự kiện"
--      ("News & events"); mục "Sự kiện" cấp một của thanh menu đổi theo (người dùng chọn đổi
--      cả menu). Neo `#events` giữ nguyên.
--   2. Dải Đội ngũ lướt được, có hai nút ← →: thêm nhãn đọc `team.previous` / `team.next`
--      (schema để TUỲ CHỌN — bản lịch sử cũ vẫn hợp lệ; thiếu thì trang không vẽ hai nút).
--   3. Điện thoại ở chân trang thành "Hotline: 0945 728 800 | 0274 222 1191" — Footer tách
--      theo `|` thành hai link `tel:`.
-- Mỗi câu UPDATE chạm một dòng (`rev` +1 → +2 cho mỗi section). Chốt theo TỪNG dòng: chữ chỉ
-- đổi khi còn NGUYÊN VĂN CŨ (admin đã tự sửa thì giữ), nhãn chỉ thêm khi chưa có khoá. Chạy
-- lại không đổi gì.

-- 1a. Tiêu đề khối `events` (tìm theo id, không theo vị trí trong mảng).
UPDATE section
   SET json = json_set(json, (SELECT '$.groups[' || g.key || '].title'
                                FROM json_each(section.json, '$.groups') g
                               WHERE json_extract(g.value, '$.id') = 'events')
                       , 'Tin tức và sự kiện'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'activities' AND locale = 'vi'
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.groups') g
                WHERE json_extract(g.value, '$.id') = 'events'
                  AND json_extract(g.value, '$.title') = 'Sự kiện & hội thảo');

UPDATE section
   SET json = json_set(json, (SELECT '$.groups[' || g.key || '].title'
                                FROM json_each(section.json, '$.groups') g
                               WHERE json_extract(g.value, '$.id') = 'events')
                       , 'News & events'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'activities' AND locale = 'en'
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.groups') g
                WHERE json_extract(g.value, '$.id') = 'events'
                  AND json_extract(g.value, '$.title') = 'Events & seminars');

-- 1b. Mục menu cấp một `events`.
UPDATE section
   SET json = json_set(json, (SELECT '$.links[' || l.key || '].label'
                                FROM json_each(section.json, '$.links') l
                               WHERE json_extract(l.value, '$.id') = 'events')
                       , 'Tin tức và sự kiện'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'vi'
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.links') l
                WHERE json_extract(l.value, '$.id') = 'events'
                  AND json_extract(l.value, '$.label') = 'Sự kiện');

UPDATE section
   SET json = json_set(json, (SELECT '$.links[' || l.key || '].label'
                                FROM json_each(section.json, '$.links') l
                               WHERE json_extract(l.value, '$.id') = 'events')
                       , 'News & events'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'nav' AND locale = 'en'
   AND EXISTS (SELECT 1 FROM json_each(section.json, '$.links') l
                WHERE json_extract(l.value, '$.id') = 'events'
                  AND json_extract(l.value, '$.label') = 'Events');

-- 2. Nhãn hai nút ← → của Đội ngũ.
UPDATE section
   SET json = json_set(json, '$.previous', 'Xem thành viên trước', '$.next', 'Xem thành viên tiếp theo'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'team' AND locale = 'vi'
   AND json_type(json, '$.previous') IS NULL;

UPDATE section
   SET json = json_set(json, '$.previous', 'Previous team members', '$.next', 'Next team members'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'team' AND locale = 'en'
   AND json_type(json, '$.previous') IS NULL;

-- 3. Hotline ở chân trang (cùng chữ cho hai ngôn ngữ, như số cũ).
UPDATE section
   SET json = json_set(json, '$.contact.phone', 'Hotline: 0945 728 800 | 0274 222 1191'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'footer' AND locale = 'vi'
   AND json_extract(json, '$.contact.phone') = '(0274) 222 0176';

UPDATE section
   SET json = json_set(json, '$.contact.phone', 'Hotline: 0945 728 800 | 0274 222 1191'),
       rev = rev + 1,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE key = 'footer' AND locale = 'en'
   AND json_extract(json, '$.contact.phone') = '(0274) 222 0176';

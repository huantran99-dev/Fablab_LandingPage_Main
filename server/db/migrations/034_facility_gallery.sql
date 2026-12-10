-- Section `facilityGallery` (API 27): bộ ảnh của từng khu vực, hiện trong carousel 3D của
-- popup mở khi bấm thẻ khu ở section Thiết bị. Database mới nhận nó từ seed. Hai chốt, cùng lý
-- do với 004 / 006:
--
--   * `WHERE EXISTS (SELECT 1 FROM section)`: trên database TRỐNG migration chạy trước seed;
--     chèn lúc đó thì seed từ chối chạy.
--   * `NOT EXISTS (... AND locale = ...)` THEO TỪNG NGÔN NGỮ: chốt theo key thôi thì dòng `vi`
--     vừa chèn làm câu `en` thấy "đã có" và bản EN không bao giờ vào.
--
-- JSON là bản ĐÓNG BĂNG của `vi.facilityGallery` / `en.facilityGallery`, sinh bằng máy. Ảnh
-- KHÔNG đi đường này (SQL không xử lý file): chạy `npm run seed:images` — scope
-- `facility-photo` chưa có ảnh nào nên script điền ảnh `workshop-laser` vào.
--
-- Hai dòng mới cộng 2 vào SUM(section.rev) — bộ đệm và ETag của người xem tự làm mới.

INSERT INTO section (locale, key, json, rev, updated_at)
SELECT 'vi', 'facilityGallery', '{"cta":"Xem hình ảnh","previous":"Ảnh trước","next":"Ảnh tiếp theo","goTo":"Xem ảnh {n}","counter":"{n} / {total}","empty":"Khu vực này đang cập nhật hình ảnh.","specsShow":"Xem thông số","specsHide":"Ẩn thông số","close":"Đóng","photoAlt":"Ảnh {title}","items":[{"id":"workshop-laser","facility":"workshop","caption":"Góc máy cắt laser"}]}', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE EXISTS (SELECT 1 FROM section)
   AND NOT EXISTS (SELECT 1 FROM section WHERE key = 'facilityGallery' AND locale = 'vi');

INSERT INTO section (locale, key, json, rev, updated_at)
SELECT 'en', 'facilityGallery', '{"cta":"View photos","previous":"Previous photo","next":"Next photo","goTo":"Show photo {n}","counter":"{n} / {total}","empty":"Photos of this area are coming soon.","specsShow":"View specifications","specsHide":"Hide specifications","close":"Close","photoAlt":"Photo of {title}","items":[{"id":"workshop-laser","facility":"workshop","caption":"Laser cutting corner"}]}', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE EXISTS (SELECT 1 FROM section)
   AND NOT EXISTS (SELECT 1 FROM section WHERE key = 'facilityGallery' AND locale = 'en');

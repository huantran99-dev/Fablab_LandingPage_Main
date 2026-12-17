-- Bài gửi form tự tạo ghi kèm hoạt động (API 30).
--
-- Nút "Đăng ký Workshop / hội thảo / cuộc thi" của section Hoạt động giờ mở được form tự tạo
-- (admin chọn cho từng hoạt động: `activities.items[].registerAction = 'form'` + `formId`). Một
-- form dùng chung được cho nhiều hoạt động, nên bài gửi phải nhớ người gửi bấm từ hoạt động nào.
--
--   event_id     id hoạt động — NULL khi form mở từ nút thường (Hero, menu, popup…)
--   event_title  tên hoạt động (bản VI) chụp lúc gửi, như `form_title` / `course_title`: admin đổi
--                tên hay xoá hoạt động về sau vẫn đọc được.
--
-- Chỉ thêm cột (không dựng lại bảng): dòng cũ nhận NULL, không đụng `section` / `rev` nội dung.

ALTER TABLE form_submission ADD COLUMN event_id TEXT;
ALTER TABLE form_submission ADD COLUMN event_title TEXT;

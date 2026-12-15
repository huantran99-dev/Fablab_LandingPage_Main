-- Nhật ký câu hỏi của trợ lý ảo FabBot (API 28): admin xem khách hỏi gì, câu nào FabBot chưa trả
-- lời được, rồi bổ sung FAQ.
--
-- Ẩn danh theo thiết kế:
--   * KHÔNG có IP, user agent hay cookie. `session` là id NGẪU NHIÊN theo tab (sessionStorage của
--     trình duyệt) — chỉ để gom các câu của cùng một cuộc trò chuyện.
--   * Số điện thoại / email trong câu hỏi bị che thành [***] ở client VÀ ở máy chủ trước khi ghi.
--   * Tự xoá sau `CHAT_LOG_RETENTION_DAYS` (90) — câu `chatbot.privacy` hứa đúng con số đó.
--
-- `folded`: câu hỏi đã chuẩn hoá (chữ thường, bỏ dấu, gộp khoảng trắng) để gom "câu hỏi hay gặp"
-- — "Học phí?" và "hoc phi" là một dòng.
-- `answered`: 0 khi FabBot rơi về câu "chưa hiểu".
-- Không đụng `section` / `content_counter`: ghi nhật ký không bao giờ đổi `rev` nội dung.

CREATE TABLE chat_log (
  id           INTEGER PRIMARY KEY,
  created_at   TEXT NOT NULL,
  -- Ngày theo giờ Việt Nam (YYYY-MM-DD), như `event.day`.
  day          TEXT NOT NULL,
  session      TEXT NOT NULL,
  locale       TEXT NOT NULL CHECK (locale IN ('vi', 'en')),
  question     TEXT NOT NULL,
  folded       TEXT NOT NULL,
  matched_kind TEXT,
  matched_id   TEXT,
  answered     INTEGER NOT NULL CHECK (answered IN (0, 1))
);

CREATE INDEX chat_log_created ON chat_log (created_at DESC);
CREATE INDEX chat_log_answered ON chat_log (answered, created_at DESC);
CREATE INDEX chat_log_folded ON chat_log (folded);

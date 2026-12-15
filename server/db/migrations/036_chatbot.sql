-- Trợ lý ảo FabBot (API 28). SINH BẰNG MÁY: phần JSON lấy từ src/i18n (vi.chatbot / en.chatbot) —
-- sửa chữ ở đó rồi sinh lại, đừng sửa tay ở đây.
--
-- 1. Section mới `chatbot`: nhãn khung chat, câu trả lời mẫu, nhãn nút dẫn đường, gợi ý và bộ
--    câu hỏi thường gặp (FAQ chỉ gồm điều trang đã có — giờ mở cửa / học phí để admin tự thêm).
--    Hai chốt, cùng lý do với 004 / 034:
--      * `WHERE EXISTS (SELECT 1 FROM section)`: trên database TRỐNG migration chạy trước seed.
--      * `NOT EXISTS (... AND locale = ...)` THEO TỪNG NGÔN NGỮ.
--    Hai dòng mới cộng 2 vào SUM(section.rev).
-- 2. Bảng `registration` DỰNG LẠI y như 014 / 017 / 021 / 024 / 025: CHECK của `source` thêm
--    'chat' (nút đăng ký trong khung trợ lý ảo). Mọi cột, ràng buộc và chỉ mục giữ nguyên.

INSERT INTO section (locale, key, json, rev, updated_at)
SELECT 'vi', 'chatbot', '{"name":"FabBot","tagline":"Trợ lý ảo của EIU FabLab","launcherLabel":"Trò chuyện với FabBot","bubble":"Xin chào! Hỏi mình về FabLab nhé.","greeting":"Chào bạn, mình là FabBot, trợ lý ảo của EIU FabLab. Mình có thể giúp bạn tìm khóa học, thiết bị, sự kiện, đội ngũ hoặc thông tin liên hệ. Bạn muốn hỏi gì?","placeholder":"Nhập câu hỏi của bạn…","send":"Gửi","close":"Đóng trò chuyện","reset":"Bắt đầu cuộc trò chuyện mới","thinking":"FabBot đang tìm câu trả lời…","you":"Bạn","privacy":"FabBot trả lời dựa trên nội dung của trang này. Câu hỏi được lưu ẩn danh tối đa 90 ngày để cải thiện trợ lý, vui lòng không nhập thông tin cá nhân.","suggestions":[{"id":"courses","label":"Có những khóa học nào?"},{"id":"elementary","label":"Khóa học cho học sinh tiểu học"},{"id":"equipment","label":"FabLab có những thiết bị gì?"},{"id":"events","label":"Sự kiện gần đây"},{"id":"contact","label":"Liên hệ FabLab thế nào?"}],"replies":{"greeting":"Chào bạn! Mình có thể giúp gì cho bạn?","thanks":"Rất vui được giúp bạn! Nếu còn thắc mắc, cứ hỏi mình nhé.","fallback":"Xin lỗi, mình chưa tìm thấy thông tin phù hợp. Bạn thử hỏi cách khác, chọn một gợi ý bên dưới, hoặc gọi {phone} để được tư vấn trực tiếp.","results":"Mình tìm thấy vài thông tin liên quan:","contact":"Bạn có thể liên hệ EIU FabLab qua:","courses":"EIU FabLab có {count} khóa học, chia thành các nhóm:","coursesByStage":"Có {count} khóa học dành cho {stage}:","coursesInGroup":"{group} gồm {count} khóa học:","more":"Còn {count} mục khác, xem đủ trên trang.","facilities":"EIU FabLab có các khu vực sau:","events":"Một vài sự kiện gần đây của EIU FabLab:","competitions":"Các cuộc thi do EIU FabLab tổ chức:","team":"Đội ngũ EIU FabLab có {count} thành viên, do {lead} ({role}) phụ trách.","projects":"Một số dự án tiêu biểu tại EIU FabLab:","partners":"EIU FabLab đồng hành cùng các đối tác:","about":"Đôi nét về EIU FabLab:","register":"Bạn có thể đăng ký trực tuyến ngay tại đây, EIU FabLab sẽ liên hệ lại:"},"actions":{"viewCourse":"Xem khóa học","viewArea":"Xem khu vực","registerCourse":"Đăng ký khóa này","registerAdvice":"Đăng ký khóa học","registerMember":"Đăng ký thành viên","registerEvent":"Đăng ký","goTo":"Xem trên trang","call":"Gọi {phone}","email":"Gửi email","open":"Mở trang"},"faq":[{"id":"fablab-la-gi","question":"EIU FabLab là gì?","answer":"EIU FabLab là không gian chế tạo số mở của Trường Đại học Quốc tế Miền Đông, nơi kết nối tri thức với thực tiễn, biến ý tưởng thành sản phẩm thông qua nghiên cứu, phát triển công nghệ và thúc đẩy giáo dục STEM.","keywords":"giới thiệu, fablab, xưởng chế tạo, about","href":"#about"},{"id":"hai-khong-gian","question":"FabLab và STEM Lab khác nhau thế nào?","answer":"FabLab là xưởng chế tạo số mở cho sinh viên, giảng viên và cộng đồng: từ học tập, nghiên cứu, thiết kế mạch đến gia công và in 3D. STEM Lab là không gian trưng bày và lớp học STEM dành cho học sinh các cấp.","keywords":"không gian, stem lab, stemlab, phòng lab","href":"#facilities"},{"id":"dang-ky-khoa-hoc","question":"Đăng ký khóa học như thế nào?","answer":"Bấm \"Đăng ký ngay\" trên thanh menu, hoặc \"Đăng ký khóa học này\" trong phần chi tiết của khóa bạn quan tâm, rồi để lại thông tin. EIU FabLab sẽ liên hệ lại để tư vấn khóa học phù hợp.","keywords":"đăng ký, ghi danh, học thử, tư vấn","href":"#courses"},{"id":"thanh-vien","question":"Làm sao để trở thành thành viên FabLab?","answer":"Thành viên được sử dụng không gian và thiết bị của xưởng, dành cho người từ 16 tuổi trở lên. Chọn tab \"Thành viên FabLab\" trong form đăng ký và để lại thông tin, EIU FabLab sẽ liên hệ hướng dẫn thủ tục.","keywords":"thành viên, sử dụng máy, dùng thiết bị, member"},{"id":"dang-ky-su-kien","question":"Đăng ký tham gia cuộc thi, workshop thế nào?","answer":"Mỗi cuộc thi, workshop hay hội thảo còn nhận đăng ký đều có nút đăng ký ngay trên thẻ của nó ở mục Hoạt động. Người tham gia dưới 16 tuổi cần phụ huynh điền tên và đồng ý thay.","keywords":"cuộc thi, workshop, hội thảo, sự kiện, tham gia","href":"#activities"}]}', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE EXISTS (SELECT 1 FROM section)
   AND NOT EXISTS (SELECT 1 FROM section WHERE key = 'chatbot' AND locale = 'vi');

INSERT INTO section (locale, key, json, rev, updated_at)
SELECT 'en', 'chatbot', '{"name":"FabBot","tagline":"EIU FabLab virtual assistant","launcherLabel":"Chat with FabBot","bubble":"Hi there! Ask me about FabLab.","greeting":"Hi, I am FabBot, the EIU FabLab virtual assistant. I can help you find courses, equipment, events, our team or contact details. What would you like to know?","placeholder":"Type your question…","send":"Send","close":"Close chat","reset":"Start a new conversation","thinking":"FabBot is looking for an answer…","you":"You","privacy":"FabBot answers from the content of this page. Questions are stored anonymously for up to 90 days to improve the assistant, so please do not enter personal information.","suggestions":[{"id":"courses","label":"What courses do you offer?"},{"id":"elementary","label":"Courses for elementary students"},{"id":"equipment","label":"What equipment does FabLab have?"},{"id":"events","label":"Recent events"},{"id":"contact","label":"How can I contact FabLab?"}],"replies":{"greeting":"Hi! How can I help you?","thanks":"Happy to help! If you have more questions, just ask.","fallback":"Sorry, I could not find a matching answer. Try asking another way, pick a suggestion below, or call {phone} to talk to us directly.","results":"Here is what I found:","contact":"You can reach EIU FabLab by:","courses":"EIU FabLab offers {count} courses in these groups:","coursesByStage":"There are {count} courses for {stage}:","coursesInGroup":"{group} include {count} courses:","more":"{count} more on the page.","facilities":"EIU FabLab has these areas:","events":"Some recent EIU FabLab events:","competitions":"Competitions organized by EIU FabLab:","team":"The EIU FabLab team has {count} members, led by {lead} ({role}).","projects":"Some featured projects at EIU FabLab:","partners":"EIU FabLab works with these partners:","about":"A quick look at EIU FabLab:","register":"You can register online right here, and EIU FabLab will get back to you:"},"actions":{"viewCourse":"View course","viewArea":"View area","registerCourse":"Register for this course","registerAdvice":"Register for a course","registerMember":"Become a member","registerEvent":"Register","goTo":"Show on page","call":"Call {phone}","email":"Send an email","open":"Open page"},"faq":[{"id":"fablab-la-gi","question":"What is EIU FabLab?","answer":"EIU FabLab is the open digital fabrication space of Eastern International University. It connects knowledge with practice and turns ideas into products through research, technology development and the promotion of STEM education.","keywords":"about, introduction, fablab, makerspace","href":"#about"},{"id":"hai-khong-gian","question":"What is the difference between FabLab and STEM Lab?","answer":"FabLab is an open digital fabrication workshop for students, faculty and the community, from study, research and circuit design to machining and 3D printing. STEM Lab offers STEM exhibits and classrooms for school students of every level.","keywords":"spaces, stem lab, stemlab, lab","href":"#facilities"},{"id":"dang-ky-khoa-hoc","question":"How do I register for a course?","answer":"Click \"Register now\" in the menu bar, or \"Register for this course\" in the details of the course you like, then leave your details. EIU FabLab will get back to you with advice on a suitable course.","keywords":"register, sign up, trial, advice","href":"#courses"},{"id":"thanh-vien","question":"How do I become a FabLab member?","answer":"Members can use the workshop space and equipment, and membership is for people aged 16 and over. Choose the \"Membership\" tab in the registration form and leave your details, and EIU FabLab will contact you about the next steps.","keywords":"member, membership, use machines, use equipment"},{"id":"dang-ky-su-kien","question":"How do I register for a competition or workshop?","answer":"Every competition, workshop or seminar that is open for registration has a register button on its card in the Activities section. Participants under 16 need a parent to fill in their name and give consent.","keywords":"competition, workshop, seminar, event, join","href":"#activities"}]}', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
 WHERE EXISTS (SELECT 1 FROM section)
   AND NOT EXISTS (SELECT 1 FROM section WHERE key = 'chatbot' AND locale = 'en');

CREATE TABLE registration_new (
  id            INTEGER PRIMARY KEY,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  kind          TEXT NOT NULL DEFAULT 'course' CHECK (kind IN ('course', 'member', 'event')),
  status        TEXT NOT NULL DEFAULT 'new'
                CHECK (status IN ('new', 'contacted', 'enrolled', 'cancelled')),
  status_at     TEXT,
  -- NULL = chưa chọn khóa, cần tư vấn (chỉ có nghĩa với kind = 'course').
  course_id     TEXT,
  -- Tên khóa (bản VI) chụp lại lúc gửi, do máy chủ tra — khóa bị xoá về sau vẫn đọc được.
  course_title  TEXT,
  -- Hoạt động (kind = 'event') và tên bản VI chụp lúc gửi, cùng lý do với course_title.
  event_id      TEXT,
  event_title   TEXT,
  locale        TEXT NOT NULL CHECK (locale IN ('vi', 'en')),
  student_name  TEXT NOT NULL,
  student_grade TEXT,
  school        TEXT,
  parent_name   TEXT,
  -- Đã chuẩn hoá về dạng 0xxxxxxxxx.
  phone         TEXT NOT NULL,
  email         TEXT,
  note          TEXT,
  admin_note    TEXT,
  birth_year    INTEGER,
  member_role   TEXT,
  interests     TEXT,
  source        TEXT NOT NULL
                CHECK (source IN ('course-modal', 'final-cta', 'nav', 'nav-drawer', 'seasonal-popup', 'events', 'hero', 'popup', 'chat')),
  referrer_host TEXT,
  consent_at    TEXT NOT NULL,
  -- Nguyên văn câu đồng ý người gửi đã thấy: bằng chứng theo Nghị định 13/2023.
  consent_text  TEXT NOT NULL,
  CHECK (kind <> 'course' OR parent_name IS NOT NULL),
  CHECK (kind <> 'event' OR event_id IS NOT NULL)
);

INSERT INTO registration_new
  (id, created_at, updated_at, kind, status, status_at, course_id, course_title, event_id, event_title,
   locale, student_name, student_grade, school, parent_name, phone, email, note, admin_note,
   birth_year, member_role, interests, source, referrer_host, consent_at, consent_text)
SELECT id, created_at, updated_at, kind, status, status_at, course_id, course_title, event_id, event_title,
       locale, student_name, student_grade, school, parent_name, phone, email, note, admin_note,
       birth_year, member_role, interests, source, referrer_host, consent_at, consent_text
  FROM registration;

DROP TABLE registration;
ALTER TABLE registration_new RENAME TO registration;

CREATE INDEX registration_created ON registration (created_at DESC);
CREATE INDEX registration_status ON registration (status, created_at DESC);
CREATE INDEX registration_course ON registration (course_id, created_at DESC);
CREATE INDEX registration_phone ON registration (phone, created_at DESC);
CREATE INDEX registration_kind ON registration (kind, created_at DESC);
CREATE INDEX registration_event ON registration (event_id, created_at DESC);

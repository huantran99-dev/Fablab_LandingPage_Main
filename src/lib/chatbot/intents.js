/**
 * Ý định của câu hỏi, dò bằng CỤM TỪ (đã bỏ dấu, theo ranh giới từ — xem normalize.js).
 *
 * Danh sách cụm từ là mã chứ không phải nội dung: đây là "ngữ pháp" của câu hỏi (hỏi liên hệ,
 * hỏi danh sách khóa học…), còn tên khóa, tên máy, cấp học thì luôn lấy từ dữ liệu trang. Viết
 * có dấu cho dễ đọc; `phrase()` tự bỏ dấu khi so.
 *
 * `GENERIC`: mọi từ / bigram của các cụm từ chỉ ý định. Bộ chấm bỏ chúng khi tìm thực thể cụ
 * thể — "có những khóa học nào" không còn chữ nội dung nào, nên đi thẳng vào danh sách nhóm
 * khóa học thay vì trả ba khóa ngẫu nhiên có chữ "khóa học".
 */
import { STOPWORDS, phrase, terms } from './normalize'

export const INTENT_PHRASES = {
  greeting: ['xin chào', 'chào', 'chào bạn', 'hello', 'hi', 'hey', 'alo', 'good morning', 'good afternoon', 'good evening'],
  thanks: ['cảm ơn', 'cám ơn', 'thank', 'thanks', 'thank you', 'tks', 'thx'],
  contact: [
    'số điện thoại', 'sđt', 'điện thoại', 'hotline', 'liên hệ', 'liên lạc', 'địa chỉ', 'email', 'mail', 'zalo', 'facebook',
    'fanpage', 'phone', 'contact', 'address', 'call', 'reach',
  ],
  // Hỏi chỗ: "FabLab ở đâu" là hỏi địa chỉ, nhưng "học AI ở đâu" là hỏi khóa AI — answer.js chỉ
  // trả địa chỉ khi không có thực thể nào khớp chắc.
  location: ['ở đâu', 'nằm ở đâu', 'chỗ nào', 'đường đi', 'chỉ đường', 'where', 'location', 'directions'],
  register: ['đăng ký', 'đăng kí', 'ghi danh', 'register', 'sign up', 'signup', 'enroll', 'enrol', 'join', 'tham gia'],
  member: ['thành viên', 'member', 'membership'],
  courses: [
    'khóa học', 'khoá học', 'khóa', 'lớp học', 'lớp', 'chương trình', 'học gì', 'course', 'class', 'program', 'programme',
  ],
  events: ['sự kiện', 'workshop', 'hội thảo', 'tin tức', 'event', 'seminar', 'news'],
  competitions: ['cuộc thi', 'giải đấu', 'thi đấu', 'competition', 'contest', 'tournament'],
  equipment: [
    'thiết bị', 'máy móc', 'máy', 'khu vực', 'không gian', 'xưởng', 'phòng lab', 'equipment', 'machine', 'facility',
    'facilities', 'space', 'area', 'lab', 'workshop space',
  ],
  lead: ['giám đốc', 'trưởng lab', 'phụ trách', 'director', 'head', 'leader', 'manager'],
  team: ['đội ngũ', 'nhân sự', 'giảng viên', 'chuyên viên', 'kỹ sư', 'thầy cô', 'người hướng dẫn', 'team', 'staff', 'mentor', 'instructor'],
  about: [
    'giới thiệu', 'sứ mệnh', 'tầm nhìn', 'giá trị cốt lõi', 'là gì', 'about', 'mission', 'vision', 'core value', 'what is',
  ],
  projects: ['dự án', 'sản phẩm', 'project', 'product'],
  partners: ['đối tác', 'hợp tác', 'partner', 'collaboration'],
}

/**
 * Cách nói khác của cấp học, theo `courses.stages[].id` (khoá tra cứu cố định, không dịch).
 * Nhãn chính thức ("Tiểu học", "Elementary school", "THCS"…) đã lấy từ dữ liệu; đây chỉ là
 * cách gọi đời thường không có trên trang. Cấp không có trong bảng vẫn khớp được theo nhãn.
 */
export const STAGE_ALIASES = {
  th: ['cấp 1', 'cấp một', 'primary school', 'primary', 'elementary', 'grade school'],
  thcs: ['cấp 2', 'cấp hai', 'middle', 'secondary school', 'junior high'],
  thpt: ['cấp 3', 'cấp ba', 'high school', 'senior high', 'phổ thông'],
}

const PREPARED = Object.fromEntries(
  Object.entries(INTENT_PHRASES).map(([name, list]) => [name, list.map((entry) => phrase(entry))]),
)

/** Tập ý định có mặt trong câu hỏi (`asked` = `phrase(câu hỏi)`). */
export function detectIntents(asked) {
  const found = new Set()
  for (const [name, list] of Object.entries(PREPARED)) {
    if (list.some((needle) => asked.includes(needle))) found.add(name)
  }
  return found
}

/**
 * Từ / bigram chỉ ý định — bỏ khi tìm thực thể. `lab`, `workshop`, `member` KHÔNG vào đây vì
 * chúng còn là một phần tên riêng ("STEM Lab", "Workshop đất sét"…) cần giữ để khớp.
 */
const KEEP = new Set(['lab', 'workshop', 'member', 'facebook', 'zalo'])
/** Từ chỉ NGƯỜI HỌC — có mặt trong câu hỏi nhưng không nói lên khóa nào ("khóa cho học sinh tiểu học"). */
const LEARNERS = ['học sinh', 'sinh viên', 'trẻ em', 'bé', 'con', 'student', 'kid', 'children', 'child', 'people', 'tuổi', 'age']
export const GENERIC = new Set(
  [...Object.values(INTENT_PHRASES).flat(), ...LEARNERS]
    .flatMap((entry) => terms(entry))
    .filter((term) => !KEEP.has(term)),
)

/** Câu chỉ toàn lời chào / cảm ơn (không hỏi gì thêm). */
const SMALL_TALK = new Set([
  ...[...INTENT_PHRASES.greeting, ...INTENT_PHRASES.thanks].flatMap((entry) => terms(entry)).flatMap((term) => term.split(' ')),
  ...STOPWORDS,
  'fabbot', 'bot', 'there', 'lot', 'very', 'so', 'nhieu',
])
export function isSmallTalk(query) {
  return terms(query).every((term) => term.split(' ').every((word) => SMALL_TALK.has(word)))
}

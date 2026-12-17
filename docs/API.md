# API — FabLab EIU

Mô tả toàn bộ HTTP API của máy chủ Express trong [server/](../server/): đọc nội dung
công khai, đăng nhập, sửa 17 section, thư viện ảnh, popup chi tiết khóa học, form đăng
ký khóa học và thống kê truy cập. Viết cho lập trình viên bảo trì dashboard hoặc tích
hợp thêm công cụ.

Mọi phản hồi mẫu dưới đây là **phản hồi thật**, chạy trên một bản sao database (rút
gọn chỗ dài bằng `…`). Deploy thì xem [DEPLOY.md](DEPLOY.md).

> **Nguồn sự thật là mã, không phải tài liệu này.** Route ở
> [server/routes/](../server/routes/), hình dạng dữ liệu ở
> [server/schema/sections.js](../server/schema/sections.js), luật cắt ngang section ở
> [server/content/invariants.js](../server/content/invariants.js). Đổi route hay hợp
> đồng thì tăng `API_VERSION` và sửa file này trong cùng commit.

## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Xác thực và chống CSRF](#2-xác-thực-và-chống-csrf)
3. [Mã lỗi chung](#3-mã-lỗi-chung)
4. [Route công khai](#4-route-công-khai)
5. [Đăng nhập — `/api/auth`](#5-đăng-nhập--apiauth)
6. [Nội dung section — `/api/admin`](#6-nội-dung-section--apiadmin)
7. [Hình dạng 19 section](#7-hình-dạng-19-section)
8. [Thư viện ảnh](#8-thư-viện-ảnh)
9. [Popup chi tiết khóa học](#9-popup-chi-tiết-khóa-học)
10. [Meta cho dashboard](#10-meta-cho-dashboard)
11. [Ví dụ trọn luồng bằng curl](#11-ví-dụ-trọn-luồng-bằng-curl)
12. [Đăng ký khóa học](#12-đăng-ký-khóa-học)
13. [Thống kê truy cập](#13-thống-kê-truy-cập)
14. [Form tự tạo và bài gửi](#14-form-tự-tạo-và-bài-gửi) *(từ API 23)*
15. [Trợ lý ảo FabBot](#15-trợ-lý-ảo-fabbot) *(từ API 28)*

### Bảng route

| Phương thức | Đường dẫn | Cần đăng nhập | Cần CSRF |
|---|---|---|---|
| GET | [`/api/health`](#get-apihealth) | | |
| GET | [`/api/content`](#get-apicontent) | | |
| GET | [`/api/content/:locale`](#get-apicontentlocale) | | |
| GET | [`/media/:filename`](#get-mediafilename) | | |
| POST | [`/api/auth/login`](#post-apiauthlogin) | | |
| GET | [`/api/auth/session`](#get-apiauthsession) | | |
| POST | [`/api/auth/logout`](#post-apiauthlogout) | ✔ | |
| POST | [`/api/auth/password`](#post-apiauthpassword) | ✔ | ✔ |
| GET | [`/api/admin/sections`](#get-apiadminsections) | ✔ | |
| GET | [`/api/admin/content/:section`](#get-apiadmincontentsection) | ✔ | |
| PUT | [`/api/admin/content/:section`](#put-apiadmincontentsection) | ✔ | ✔ |
| GET | [`/api/admin/history/:section`](#get-apiadminhistorysection) | ✔ | |
| POST | [`/api/admin/history/:id/restore`](#post-apiadminhistoryidrestore) | ✔ | ✔ |
| GET | [`/api/admin/media`](#get-apiadminmedia) | ✔ | |
| POST | [`/api/admin/media`](#post-apiadminmedia) | ✔ | ✔ |
| PATCH | [`/api/admin/media/:id`](#patch-apiadminmediaid) | ✔ | ✔ |
| DELETE | [`/api/admin/media/:id`](#delete-apiadminmediaid) | ✔ | ✔ |
| GET | [`/api/admin/course-details/:id`](#get-apiadmincourse-detailsid) | ✔ | |
| PUT | [`/api/admin/course-details/:id`](#put-apiadmincourse-detailsid) | ✔ | ✔ |
| GET | [`/api/admin/meta`](#get-apiadminmeta) | ✔ | |
| POST | [`/api/registrations`](#post-apiregistrations) | | |
| POST | [`/api/events`](#post-apievents) | | |
| GET | [`/api/admin/registrations`](#get-apiadminregistrations) | ✔ | |
| GET | [`/api/admin/registrations/export`](#get-apiadminregistrationsexport) | ✔ | |
| GET | [`/api/admin/registrations/:id`](#get-apiadminregistrationsid) | ✔ | |
| PATCH | [`/api/admin/registrations/:id`](#patch-apiadminregistrationsid) | ✔ | ✔ |
| DELETE | [`/api/admin/registrations/:id`](#delete-apiadminregistrationsid) | ✔ | ✔ |
| GET | [`/api/admin/stats`](#get-apiadminstats) | ✔ | |
| POST | [`/api/forms/:id`](#post-apiformsid) | | |
| GET | [`/api/admin/form-submissions`](#get-apiadminform-submissions) | ✔ | |
| GET | [`/api/admin/form-submissions/export`](#get-apiadminform-submissionsexport) | ✔ | |
| GET | [`/api/admin/form-submissions/:id`](#get-apiadminform-submissionsid) | ✔ | |
| PATCH | [`/api/admin/form-submissions/:id`](#patch-apiadminform-submissionsid) | ✔ | ✔ |
| DELETE | [`/api/admin/form-submissions/:id`](#delete-apiadminform-submissionsid) | ✔ | ✔ |
| POST | [`/api/chat/log`](#post-apichatlog) | | |
| GET | [`/api/admin/chat-logs`](#get-apiadminchat-logs) | ✔ | |
| GET | [`/api/admin/chat-logs/summary`](#get-apiadminchat-logssummary) | ✔ | |
| GET | [`/api/admin/chat-logs/export`](#get-apiadminchat-logsexport) | ✔ | |
| DELETE | [`/api/admin/chat-logs`](#delete-apiadminchat-logs) | ✔ | ✔ |
| DELETE | [`/api/admin/chat-logs/:id`](#delete-apiadminchat-logsid) | ✔ | ✔ |

"Cần đăng nhập" kéo theo kiểm `Origin` cho mọi phương thức không phải GET (xem mục 2).

---

## 1. Tổng quan

- **Gốc:** cùng tên miền với trang. Máy lập trình: `http://127.0.0.1:3001`, hoặc qua
  Vite `http://localhost:5173` (Vite chuyển tiếp `/api`, `/media`).
- **Định dạng:** JSON UTF-8, trừ `POST /api/admin/media` nhận byte ảnh thô.
- **Không có CORS.** API chỉ dùng được từ chính trang (same-origin). Đây là chủ đích:
  cookie đăng nhập và kiểm `Origin` dựa trên điều đó.
- **Phiên bản:** `GET /api/health` trả `api` (hiện là `29`, hằng `API_VERSION` trong
  [content.public.js](../server/routes/content.public.js)). Dashboard so với
  `EXPECTED_API` trong [src/admin/App.jsx](../src/admin/App.jsx) và hiện băng đỏ nếu máy
  chủ thấp hơn — dấu hiệu máy chủ chưa được khởi động lại sau khi cập nhật.
- **Chuỗi `error` là mã cho máy đọc**, viết không dấu, ổn định để so sánh. Không hiện
  thẳng cho người dùng; dashboard dịch lại ở `describeError` trong
  [src/admin/lib/api.js](../src/admin/lib/api.js). Riêng thông báo lỗi Zod trong
  `vi[].message` / `en[].message` có thể có dấu (bản địa hoá tiếng Việt của Zod).
- **Hai ngôn ngữ luôn đi cùng nhau.** Mọi route ghi nội dung nhận và ghi `vi` + `en`
  trong **một giao dịch**; không có route nào ghi riêng một ngôn ngữ.

---

## 2. Xác thực và chống CSRF

### Cookie

| Cookie | Thuộc tính | Vai trò |
|---|---|---|
| `fablab_admin` | `HttpOnly`, `SameSite=Lax`, `Path=/api`, `Secure` khi `NODE_ENV=production` | Token phiên mờ 32 byte, dạng hex. Database chỉ lưu sha256 của nó |
| `fablab_csrf` | như trên nhưng **không** `HttpOnly` | Token CSRF 24 byte, dạng hex. Dashboard lấy token từ JSON (`csrfToken`), không đọc cookie |

**`Path=/api`, không phải `/`**: trang, CSS, JS và ảnh không mang cookie nào. Production
đứng sau WAF của trường; với `Path=/` hai chuỗi ngẫu nhiên đi kèm mọi request và WAF
thỉnh thoảng chặn nhầm (trang mất CSS, hoặc hiện trang "Attack blocked"). Token dạng hex
cũng vì lý do đó: base64url có thể chứa `--`, dấu chú thích SQL trong mắt WAF.
Cookie cũ ở `Path=/` được chuyển sang `/api` ở lượt `GET /api/auth/session` kế tiếp, nên
admin đang đăng nhập không bị đá ra.

Phiên sống **7 ngày kể từ lần dùng cuối** (gia hạn trượt), trần cứng **30 ngày** kể từ
lúc đăng nhập. Đổi mật khẩu xoá mọi phiên.

### Ba lớp kiểm cho request ghi

Áp cho mọi request **không phải GET/HEAD/OPTIONS** tới `/api/admin/*`,
`/api/auth/logout`, `/api/auth/password`:

1. **Phiên** — cookie `fablab_admin` hợp lệ, không thì `401 chua dang nhap`.
2. **Gốc request** — header `Origin` phải bằng `SITE_ORIGIN` (hoặc
   `http://127.0.0.1:<PORT>` / `http://localhost:<PORT>`), **hoặc** trình duyệt gửi
   `Sec-Fetch-Site: same-origin`. Không thì `403 goc request khong hop le`.
3. **CSRF** — header `x-csrf-token` phải bằng giá trị cookie `fablab_csrf`. Không thì
   `403 thieu hoac sai CSRF token`. `/api/auth/logout` không đòi lớp này.

Lấy token từ trường `csrfToken` trong phản hồi `POST /api/auth/login` hoặc
`GET /api/auth/session`.

> **Mỗi lần gọi `GET /api/auth/session` là một token CSRF MỚI**, và cookie cũ bị thay.
> Luôn dùng token của lần gọi gần nhất. Hai tab dashboard cùng mở: tab nào tải lại sau
> sẽ làm token của tab kia hết hiệu lực (`403`), tải lại tab đó là xong.

Mọi `/api/admin/*` kiểm phiên **trước** khi xét route, nên dò bằng request chưa đăng
nhập luôn nhận `401` — không phân biệt được route có tồn tại hay không.

### Giới hạn đăng nhập

| Tầng | Luật | Phản hồi |
|---|---|---|
| Theo IP | **5 lượt gọi `/api/auth/login` mỗi 15 phút**, tính cả lượt **thành công** | `429` + header `Retry-After`, `RateLimit`, `RateLimit-Policy: 5;w=900` |
| Theo tài khoản | Từ lần sai thứ 5, khoá 1 s, 2 s, 4 s… gấp đôi mỗi lần, trần 15 phút. Đăng nhập đúng thì về 0 | `401` kèm `lockedSeconds` |

IP lấy từ `X-Forwarded-For` (`trust proxy 1`) — sau nginx bắt buộc đặt header này, xem
[DEPLOY.md](DEPLOY.md#6-deploy-lần-đầu).

### curl: tự đặt `Origin`

curl không gửi `Origin` hay `Sec-Fetch-Site`, nên phải tự thêm. Mẫu dùng trong cả tài
liệu:

```bash
D=http://127.0.0.1:3001          # production: https://ten-mien
JAR=cookies.txt
O="Origin: $D"                   # phai khop SITE_ORIGIN

curl -s -c $JAR -H "$O" -H 'content-type: application/json' \
  -d '{"username":"admin","password":"..."}' $D/api/auth/login

# Token CSRF chinh la gia tri cookie fablab_csrf trong jar:
CSRF=$(awk '$6=="fablab_csrf"{print $7}' $JAR)

# Request ghi: -b gui cookie, them Origin va x-csrf-token
curl -s -b $JAR -H "$O" -H "x-csrf-token: $CSRF" ...
```

Nếu gọi `GET /api/auth/session` giữa chừng thì dùng `-b $JAR -c $JAR` để jar nhận cookie
CSRF mới, rồi đọc lại `CSRF`.

---

## 3. Mã lỗi chung

Mọi lỗi có dạng `{ "error": "<ma>", ...chi tiết }`.

| Mã | Khi nào | `error` |
|---|---|---|
| `400` | Thiếu/sai tham số, section không có schema, gắn ảnh cho section không có ảnh | nhiều loại, xem từng route |
| `401` | Chưa đăng nhập / hết phiên; sai mật khẩu | `chua dang nhap`, `ten dang nhap hoac mat khau khong dung` |
| `403` | Sai gốc request; thiếu/sai CSRF | `goc request khong hop le`, `thieu hoac sai CSRF token` |
| `404` | Không có route / section / ảnh / khóa học / bản lịch sử | `khong co route nay`, `khong co section nay`, … |
| `409` | `rev` lệch (người khác đã sửa); xoá ảnh đang dùng | `noi dung da bi nguoi khac sua`, `anh dang duoc dung, go khoi cac muc truoc` |
| `415` | Tải lên thứ không phải JPEG/PNG/WebP | `chi nhan anh JPEG, PNG, WebP ...`, `file khong phai anh hop le ...` |
| `422` | Nội dung sai — ba dạng, xem [PUT section](#put-apiadmincontentsection) | `noi dung khong hop le`, `hai ngon ngu khong cung cau truc`, `noi dung vi pham rang buoc cua trang` |
| `429` | Quá giới hạn đăng nhập; gửi form đăng ký quá nhiều lần | `thu qua nhieu lan, doi mot lat`, `gui qua nhieu lan` |
| `503` | Form đăng ký chạm trần số lượt trong ngày | `tam ngung nhan dang ky` (`code: "paused"`) |
| `500` | Lỗi máy chủ thật | `loi may chu` |

Lỗi của **bộ đọc thân request** trả đúng mã của nó (từ API 3; trước đó bị gộp thành
`500`), với `error` là loại lỗi của body-parser:

| Trường hợp | Mã | Thân |
|---|---|---|
| Thân JSON hỏng cú pháp | `400` | `{"error":"entity.parse.failed"}` |
| Thân JSON lớn hơn 2 MB (8 KB với form đăng ký, 2 KB với sự kiện) | `413` | `{"error":"entity.too.large"}` |
| File tải lên lớn hơn 40 MB (trần của video) | `413` | `{"error":"entity.too.large"}` |
| Ảnh tải lên 15–40 MB *(từ API 10)* | `413` | `{"error":"anh qua lon (toi da 15 MB)"}` |

Nếu nginx đứng trước với `client_max_body_size 41m` thì file trên 41 MB nhận `413`
**dạng HTML** từ nginx, không phải JSON.

---

## 4. Route công khai

Không cần đăng nhập. Trang công khai chỉ gọi `GET /api/content`.

### `GET /api/health`

Máy chủ còn sống không, đang ở bản nội dung nào, phiên bản API nào.

```json
{"ok":true,"rev":398,"updatedAt":"2026-12-15T04:42:30.256Z","api":30}
```

| Trường | Ý nghĩa |
|---|---|
| `rev` | Số hiệu bản nội dung toàn trang = tổng `rev` các section + bộ đếm chi tiết khóa học. Đổi mỗi khi có bất cứ thứ gì hiển thị trên trang được ghi |
| `updatedAt` | Thời điểm ghi gần nhất (ISO 8601, UTC) |
| `api` | Phiên bản hợp đồng API |

### `GET /api/content`

Toàn bộ nội dung cả hai ngôn ngữ, đúng hình dạng mà component React đọc.

```json
{
  "rev": 36,
  "generatedAt": "2026-09-15T04:33:22.698Z",
  "updatedAt": "2026-09-14T08:57:52.474Z",
  "vi": { "nav": {…}, "hero": {…}, "pillars": {…}, "stats": {…}, "courses": {…},
          "facilities": {…}, "equipment": {…}, "facilityGallery": {…}, "projects": {…}, "partners": {…}, "activities": {…}, "team": {…},
          "testimonials": {…}, "finalCta": {…}, "footer": {…} },
  "en": { … cùng khoá … }
}
```

**Header cache:**

```
ETag: W/"content-70"
Cache-Control: no-cache
```

Gửi `If-None-Match: W/"content-70"` → `304 Not Modified`, không thân. ETag chỉ đổi khi
`rev` đổi. `no-cache` buộc trình duyệt **hỏi lại mỗi lần** (nội dung không đổi chỉ tốn
một 304 rỗng), nên admin lưu xong là lần tải kế tiếp thấy ngay. Bản trước dùng
`public, max-age=60, stale-while-revalidate=600` và phải tải lại vài lần mới thấy thay
đổi — đừng đưa lại. `/api/health` và mọi `/api/admin/*`, `/api/auth/*` trả `no-store`.

**So với dữ liệu trong `PUT` section**, bản ráp này có thêm:

- `image: { url, width, height }` trên từng mục của `courses.items`, `facilities.items`,
  `activities.items`, `partners.items`, `team.members`, và trên chính `hero`. Mục chưa
  gắn ảnh thì **không có** khoá `image`.
- `courses.details`: object `{ idKhoaHoc: { overview?, knowledge?, skills?, curriculum?, audience?, sourceUrl?, viOnly? } }`.
  **Cố ý không đối xứng** giữa `vi` và `en` — khóa không có trang tiếng Anh thì thiếu
  hẳn mục hoặc mang `viOnly: true`.

### `GET /api/content/:locale`

Một ngôn ngữ. `:locale` là `vi` hoặc `en`.

```json
{"rev":36,"generatedAt":"2026-09-15T04:33:22.698Z","locale":"vi","content":{"nav":{"brandTagline":"Xưởng chế tạo số",…},…}}
```

ETag mang hậu tố ngôn ngữ (`W/"content-36-vi"`), `304` như trên. Ngôn ngữ lạ:

```json
{"error":"locale khong ton tai","locale":"fr"}          // 404
```

### `GET /media/:filename`

File ảnh. Tên file mang 8 ký tự đầu của sha256 nội dung (`team-hien.b0c6ac72.jpg`), nên
đổi ảnh là đổi URL:

```
Cache-Control: public, max-age=31536000, immutable
```

Tìm ở `DATA_DIR/media/` trước, rồi `dist/media/`. Không có thì **`404` thật** (không
rơi về trang HTML).

---

## 5. Đăng nhập — `/api/auth`

Chỉ có **một** tài khoản admin, tạo bằng `npm run admin:create`. Không có route tạo
tài khoản.

### `POST /api/auth/login`

Không kiểm `Origin`/CSRF (chưa có phiên để chống giả mạo). Bị giới hạn theo IP.

```json
{ "username": "admin", "password": "..." }
```

**200** — đặt cookie `fablab_admin` + `fablab_csrf`:

```json
{"authenticated":true,"username":"doc-test","csrfToken":"T3n6V-CUXzeQ5G4JX7jApUG5o1AgZhdq"}
```

| Mã | Thân |
|---|---|
| `400` | `{"error":"thieu ten dang nhap hoac mat khau"}` |
| `401` | `{"error":"ten dang nhap hoac mat khau khong dung"}` — cố ý không nói sai tên hay sai mật khẩu. Đang bị khoá thì thêm `"lockedSeconds": 8` |
| `429` | `{"error":"thu qua nhieu lan, doi mot lat"}` |

### `GET /api/auth/session`

Không yêu cầu đăng nhập — `authenticated: false` là câu trả lời hợp lệ.

```json
{"authenticated":false}
```

```json
{"authenticated":true,"username":"doc-test","csrfToken":"czyX5sPwms-ypV_6-QvYar6HLMgwRUoz"}
```

Khi đã đăng nhập: **cấp token CSRF mới** và thay cookie `fablab_csrf`. Đồng thời gia
hạn phiên.

### `POST /api/auth/logout`

Cần phiên + `Origin`. Không cần CSRF. Xoá phiên trong database và cả hai cookie.

```json
{"authenticated":false}
```

### `POST /api/auth/password`

Cần phiên + `Origin` + CSRF.

```json
{ "current": "mat khau hien tai", "next": "mat khau moi it nhat 12 ky tu" }
```

**200** — **đăng xuất mọi nơi**, kể cả phiên đang gọi:

```json
{"ok":true,"message":"da doi mat khau, dang nhap lai"}
```

| Mã | Thân |
|---|---|
| `400` | `{"error":"thieu mat khau hien tai hoac mat khau moi"}` |
| `400` | `{"error":"mat khau moi phai it nhat 12 ky tu"}` |
| `401` | `{"error":"mat khau hien tai khong dung"}` — **tính vào bộ đếm khoá tài khoản** |

---

## 6. Nội dung section — `/api/admin`

Mọi route trong mục này cần phiên; route ghi cần thêm `Origin` + CSRF.

### `GET /api/admin/sections`

Các section sửa được, **theo thứ tự xuất hiện trên trang**.

```json
{"editable":["nav","hero","stats","facilities","equipment","projects","pillars","courses","activities","team","partners","testimonials","finalCta","register","footer"]}
```

### `GET /api/admin/content/:section`

Cặp hai ngôn ngữ của một section, kèm `rev` để gửi lại khi lưu.

```json
{
  "section": "team",
  "vi": { "eyebrow": "…", "title": "…", "members": [ { "id": "hien", "name": "…", … }, … ] },
  "en": { … },
  "rev": 10,
  "images": {
    "hien": { "mediaId": 44, "url": "/media/team-hien.b0c6ac72.jpg", "width": 240, "height": 240, "note": null },
    "huan": { "mediaId": 45, "url": "/media/team-huan.a8914598.jpg", "width": 240, "height": 240, "note": null }
  }
}
```

| Trường | Ý nghĩa |
|---|---|
| `vi`, `en` | Dữ liệu thô của section — **không** có khoá `image` (ảnh nằm ở `images`) |
| `rev` | Tổng `rev` của hai dòng VI + EN. **Mỗi lượt lưu tăng 2** |
| `images` | `null` nếu section không mang ảnh. Ngược lại là map `idMục → ảnh`; `hero` dùng khoá `"hero"`. `note` là ghi chú nguồn (`~` ảnh gần đúng, `↺` ảnh dùng lại) |
| `videos` | *(từ API 10)* Chỉ có ở `activities`: map `idMục → { mediaId, url, width, height, duration, note }` — video nền banner Cuộc thi. Section khác không có khoá này |
| `decors` | *(từ API 13)* Chỉ có ở `seasonal`: map `idMục → { mediaId, url, width, height, note }` — ảnh trang trí góc khối Hero của sự kiện mùa |

Section có ảnh: `hero`, `courses`, `facilities`, `equipment`, `projects`, `activities`, `partners`, `team`, `seasonal` (ảnh popup), `motifs` (*từ API 17* — ảnh của `shapes[]`, scope `motif-shape`), `facilityGallery` (*từ API 27* — scope `facility-photo`).
Section có video: `activities`. Section có ảnh trang trí: `seasonal`.

Ba khe media khai ở **một bảng** `MEDIA_SLOTS` trong [assemble.js](../server/content/assemble.js):
mỗi khe một scope trong bảng `binding` (`seasonal` / `seasonal-decor` cho sự kiện mùa).

Section không tồn tại: `404 {"error":"khong co section nay","section":"khong-co"}`.

### `PUT /api/admin/content/:section`

Ghi **cả hai ngôn ngữ** của một section, tuỳ chọn thay ảnh, trong một giao dịch.

```json
{
  "vi":  { …toàn bộ section tiếng Việt… },
  "en":  { …toàn bộ section tiếng Anh, CÙNG CẤU TRÚC… },
  "rev": 10,
  "note": "sửa chức danh",
  "images": { "tuan": 60, "hien": null },
  "videos": { "drone-soccer": 81 },
  "decors": { "tet-2027": 84 }
}
```

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `vi`, `en` | ✔ | Toàn bộ section (ghi đè, không phải vá từng phần). Hình dạng ở [mục 7](#7-hình-dạng-17-section) |
| `rev` | nên có | `rev` nhận từ `GET`. **Bỏ trống thì KHÔNG kiểm xung đột** — lượt lưu đè lên bất cứ thay đổi nào của người khác |
| `note` | | Ghi chú lịch sử, cắt ở 200 ký tự |
| `images` | | `{ idMục: idẢnh }` để gắn/thay, `{ idMục: null }` để gỡ. Mục không nhắc tới giữ nguyên ảnh. Chỉ dùng cho section có ảnh |
| `videos` | | *(từ API 10)* Như `images`, cho video nền — chỉ `activities`. Media phải là **video** (`mime` `video/…`); khe ảnh cũng chỉ nhận ảnh |
| `decors` | | *(từ API 13)* Như `images`, cho ảnh trang trí — chỉ `seasonal`. Media phải là ảnh |

**Máy chủ xử lý theo đúng thứ tự**, dừng ở bước hỏng đầu tiên:

1. Section có schema không → `400`
2. `images` / `videos` / `decors` là object → `400`
3. `vi` và `en` đúng schema → `422` dạng *schema*
4. `vi` và `en` cùng cấu trúc khoá → `422` dạng *đối xứng*
5. Gửi một khe media cho section không có khe đó (`images`, `videos`, `decors`) → `400`
6. `rev` khớp → `409`
6. Chép bản hiện tại (kèm ảnh) sang lịch sử
7. Ghi hai ngôn ngữ, áp `images`, `videos`, `decors` → `422` nếu mục/media không tồn tại, hoặc
   gắn video vào khe ảnh (và ngược lại)
8. **Mục vừa bị xoá trong lượt này** thì gỡ ảnh và video của nó (ảnh "mồ côi" có sẵn từ
   trước được giữ nguyên, có chủ đích)
9. Ráp lại toàn trang, chạy bộ ràng buộc, so với **kết quả chạy trước khi ghi** — chỉ
   **lỗi mới** mới chặn (`422` dạng *ràng buộc*, rollback toàn bộ), chỉ **cảnh báo
   mới** mới trả về

**200:**

```json
{"ok":true,"section":"testimonials","rev":4,"warnings":[]}
```

`warnings` là mảng chuỗi — ví dụ mục mới chưa có ảnh. Lượt lưu **đã thành công**;
cảnh báo chỉ để hiện cho người sửa.

**Lỗi:**

```json
// 400 — section không có schema
{"error":"section nay chua mo cho sua","section":"khong-co","editable":["nav","hero",…]}

// 400
{"error":"images phai la object { idMuc: idMedia | null }"}
{"error":"section nay khong co anh","section":"finalCta"}
{"error":"section nay khong co video","section":"team"}

// 409 — người khác (hoặc tab khác) đã lưu trước. GET lại rồi áp thay đổi lên bản mới.
{"error":"noi dung da bi nguoi khac sua","expectedRev":1,"currentRev":2}

// 422 dạng schema — mảng lỗi riêng cho từng ngôn ngữ, `path` tính từ gốc section
{"error":"noi dung khong hop le",
 "vi":[{"path":"items.0","message":"Khóa không được nhận dạng: \"extra\""}],
 "en":[{"path":"items.0.quote","message":"khong duoc de trong"}]}

// 422 dạng đối xứng — đường khoá có ở ngôn ngữ này mà thiếu ở ngôn ngữ kia
{"error":"hai ngon ngu khong cung cau truc",
 "missingInEn":["testimonials.items[id=t3].id","testimonials.items[id=t3].name",…],
 "missingInVi":[]}

// 422 dạng ràng buộc — luật cắt ngang section, kiểm trên toàn trang sau khi ghi
{"error":"noi dung vi pham rang buoc cua trang",
 "invariants":["vi activities.items[drone-soccer]: kind 'khong-co' khong co nhan trong activities.kinds",
               "vi activities.items[drone-soccer]: kind 'khong-co' khong khoi nao nhan -> roi vao khoi cuoi, sai cho",
               …]}

// 422 — ảnh / video
{"error":"gan anh cho muc khong ton tai","itemId":"x"}
{"error":"anh khong co trong thu vien","itemId":"tuan","mediaId":999}
{"error":"media #1 khong phai video","itemId":"drone-soccer","mediaId":1}
{"error":"media #81 khong phai anh","itemId":"drone-soccer","mediaId":81}
```

### `GET /api/admin/history/:section`

20 dòng lịch sử gần nhất. **Mỗi lượt lưu sinh hai dòng** (một `vi`, một `en`) cùng
`saved_at` — tức khoảng 10 lượt lưu.

```json
{"section":"testimonials","entries":[
  {"id":14,"locale":"en","rev":1,"saved_at":"2026-09-15T04:33:24.208Z","note":"thu tai lieu API"},
  {"id":13,"locale":"vi","rev":1,"saved_at":"2026-09-15T04:33:24.208Z","note":"thu tai lieu API"}
]}
```

Mỗi dòng là **bản TRƯỚC khi lượt lưu đó ghi đè**; `rev` là `rev` của riêng ngôn ngữ đó
lúc ấy. Section không tồn tại thì `entries` rỗng (không `404`).

### `POST /api/admin/history/:id/restore`

Khôi phục bản lịch sử `:id` — dùng id của dòng `vi` hay `en` đều được, máy chủ luôn lấy
**cả hai ngôn ngữ** cùng thời điểm, và **cả ảnh** của section lúc đó. Không có thân,
không cần `rev`.

Khôi phục là một lượt lưu bình thường: tự tạo dòng lịch sử mới (ghi chú
`khoi phuc tu <thời điểm>`), chạy đủ bộ ràng buộc, có thể nhận `422`.

```json
{"ok":true,"rev":12,"warnings":[]}
```

| Mã | Thân |
|---|---|
| `404` | `{"error":"khong co ban ghi lich su nay"}` |
| `409` | `{"error":"ban lich su nay thieu mot ngon ngu, khong khoi phuc duoc"}` |

Ảnh đã bị xoá khỏi thư viện kể từ lúc đó thì mục đó để trống ảnh và có một dòng trong
`warnings`. Bản lịch sử có từ trước migration 002 không lưu ảnh → giữ ảnh hiện tại.

Video của `activities` cũng quay về theo bản lịch sử *(từ API 10)*. Bản lịch sử của
`activities` lưu trước API 10 (chỉ có ảnh) thì **giữ video hiện tại** — lúc đó chưa có
video nào để quay về.

---

## 7. Hình dạng 19 section

Tóm tắt [server/schema/sections.js](../server/schema/sections.js). Luật chung:

- **Strict ở mọi cấp:** khoá thừa → `422` (`Khóa không được nhận dạng`). Khoá `image`
  **không được** gửi trong `vi`/`en` — ảnh đi qua trường `images`.
- **Chữ** (ký hiệu `chữ(N)` dưới đây): chuỗi, tự cắt khoảng trắng hai đầu, không rỗng,
  tối đa N ký tự.
- **`id`:** `^[a-z0-9][a-z0-9-]*$`. Là khoá tra ảnh, icon, neo menu — **không đổi sau
  khi tạo**, và phải giống hệt nhau giữa `vi` và `en`.
- **`href`:** `#`, `#neo`, `http(s)://…`, `mailto:…`, hoặc `tel:…`. Neo phải có thật trên
  trang (kiểm ở bước ràng buộc).
- Thứ tự phần tử mảng **là thứ tự hiển thị**.
- **`hidden?: true`** ở cấp trên cùng của 11 khối `hero`, `stats`, `facilities`, `projects`,
  `pillars`, `courses`, `activities`, `team`, `partners`, `testimonials`, `finalCta`
  *(từ API 20)*: khối đang tắt trên trang công khai. Chỉ `true` hoặc vắng (vắng = hiện);
  `vi` và `en` phải cùng trạng thái (lệch → `422` dạng ràng buộc). Link trỏ vào neo của khối
  đang tắt **không** bị coi là lỗi — trang tự ẩn link đó.

### Trường dùng chung — phải bằng nhau giữa VI và EN

Trên mọi phần tử mảng có `id`, các trường sau không được dịch:
`group`, `level`, `stage`, `topic`, `icon`, `kind`, `kinds`, `value`, `suffix`, `lead`,
`href`, `filterable`, `facility`, `status` — cộng thêm `team.members[].name`. Từ API 23 thêm
`style`, `arrow`, `action`, `registerKind`, `courseId`, `formId`, `popupId` (nút), `fieldType`,
`required`, `allowMinors`, `closed` (form tự tạo). Lệch → `422` dạng ràng buộc
(`truong khong dich nhung khac nhau`).

### nav

| Trường | Kiểu |
|---|---|
| `brandTagline` | chữ(80) |
| `openMenu`, `closeMenu`, `switchLanguage` | chữ(40) |
| `buttons[]` (≤ 2) | [nút](#nút-do-admin-tạo-từ-api-23) — góc phải thanh menu (từ `sm`) và cuối menu trượt trên điện thoại *(từ API 23)* |
| `cta` | chữ(40), tuỳ chọn — **nút cũ trước API 23**, chỉ còn để bản lịch sử cũ hợp lệ (vắng `buttons` thì trang dựng nút "mở form đăng ký" từ đây) |
| `links[]` (≥ 1) | **hoặc** link `{ id, label: chữ(60), href }` **hoặc** nhánh `{ id, label: chữ(60), children: [{ id, label: chữ(80), href }] (≥ 1) }` — không bao giờ có cả `href` lẫn `children` |

### hero *(có ảnh: khoá `"hero"`)*

| Trường | Kiểu |
|---|---|
| `eyebrow` | chữ(80) |
| `title` | chữ(120) |
| `description` | chữ(400) |
| `buttons[]` (≤ 3) | [nút](#nút-do-admin-tạo-từ-api-23) dưới đoạn mô tả *(từ API 23)* |
| `primaryCta`, `secondaryCta` | chữ(40), tuỳ chọn — nút cũ trước API 23 (vắng `buttons` thì trang dựng hai link `#courses` / `#facilities` từ đây) |
| `imageAlt` | chữ(200) |
| `floatingBadges[]` (≤ 4) | `{ id, label: chữ(40) }` |

### pillars

`eyebrow` chữ(80) · `title` chữ(120) · `description` chữ(400) ·
`items[]`: `{ id, title: chữ(80), description: chữ(400) }`.
`id` của mục tra icon; id không có icon thì component dùng icon theo vị trí.

- `missionTitle`: chữ(80) — tiêu đề khối Sứ mệnh (h3, ngang cấp Tầm nhìn / Giá trị cốt lõi). *(từ API 11)*
- `vision`: `{ title: chữ(80), body: chữ(400) }` — khối Tầm nhìn. *(từ API 4)*
- `visionHighlights[]` (≤ 4, có thể vắng): `{ id, label: chữ(60) }` — điểm nhấn dưới câu tầm nhìn. *(từ API 11)*
- `valuesTitle`: chữ(80) — tiêu đề khối "Giá trị cốt lõi". *(từ API 6)*
- `values[]` (≥ 1): `{ id, title: chữ(40), description: chữ(300) }` — accordion đánh số 01, 02…; `description` hiện khi bấm mở. *(từ API 4; `description` từ API 11)*

Database seed trước ngày có các khoá này nhận chúng qua migration
`005_pillars_vision_values.sql` (`vision`, `values`), `007_pillars_values_title.sql`
(`valuesTitle`) và `013_about_restructure.sql` (`missionTitle`, `visionHighlights`,
`values[].description`, đổi `title` cũ "Sứ mệnh của EIU FabLab" thành "Về EIU FabLab"). Component vẫn chịu được khi chúng vắng (bản lịch
sử cũ khôi phục lại bỏ qua schema): thiếu thì bỏ hẳn khối, không sập trang.

### stats

`items[]` (≥ 1): `{ id, label: chữ(80), value, suffix }`

- `value`: **số nguyên** ≥ 0, ≤ 10⁹ — gửi chuỗi `"2400"` là `422`.
- `suffix`: chuỗi ≤ 4 ký tự, **được rỗng** (`"+"`, `"%"`, `""`).

### courses *(có ảnh: theo `items[].id`)*

| Trường | Kiểu |
|---|---|
| `eyebrow` | chữ(80) |
| `title` | chữ(120) |
| `description` | chữ(400) |
| `imageAlt` | chữ(200) |
| `cardCta`, `ageLabel`, `showMore`, `showLess` | chữ(40) |
| `comingSoon` | chữ(40), tuỳ chọn — nhãn "Sắp ra mắt" của khóa có cờ `comingSoon` *(từ API 21; database đã seed nhận qua migration `023_intensive_courses.sql`; vắng thì không vẽ nhãn)* |
| `emptyState` | chữ(200) |
| `filters` | `{ all: chữ(40), empty: chữ(200), stage: chữ(40), topic: chữ(40) }` |
| `modal` | `{ overview, knowledge, skills, curriculum, audience, register: chữ(60); source: chữ(80); close: chữ(40); empty, viOnly: chữ(200) }` |
| `levels` | object `{ idCapDo: chữ(40) }` |
| `groups[]` (≥ 1) | `{ id, title: chữ(120), description: chữ(400), filterable?: boolean }` |
| `stages[]` | `{ id, label: chữ(80), short: chữ(20) }` |
| `topics[]` | `{ id, label: chữ(80) }` |
| `items[]` | **một trong hai kiểu thẻ** (bảng dưới) |

| Kiểu thẻ | Trường |
|---|---|
| Cấp độ | `id`, `group`, `title: chữ(200)`, `description: chữ(600)`, `level`, `duration: chữ(80)`, `age: chữ(40)` |
| Cấp học (cả hai nhóm, từ migration 023) | `id`, `group`, `title: chữ(200)`, `description: chữ(600)`, `stage`, `topic`, `icon`, `comingSoon?: true` *(từ API 21; trường dùng chung)* |

Không trộn trường của hai kiểu. `courses.details` **không** ghi qua route này — dùng
[mục 9](#9-popup-chi-tiết-khóa-học).

Ràng buộc: `group` phải có trong `groups`, `level` trong `levels`, `stage` trong
`stages`, `topic` trong `topics`, `icon` trong bảng icon khóa học (lấy danh sách ở
[`/meta`](#get-apiadminmeta) → `icons.course`).

### facilities *(có ảnh)*

`eyebrow` chữ(80) · `title` chữ(120) · `description` chữ(400) · `imageAlt` chữ(200) ·
`groups[]?` (≥ 1, *từ API 26*): `{ id, title: chữ(120), description: chữ(400) }` ·
`items[]`: `{ id, group?, title: chữ(80), description: chữ(400) }`.

- `groups`: các **không gian** (FabLab, STEM Lab), thứ tự trong mảng là thứ tự hiển thị. Mỗi
  không gian là một khối có neo `#facilities-<id>` (menu trỏ vào). Tuỳ chọn: bản lịch sử cũ
  không có thì trang vẽ một lưới phẳng.
- `items[].group` là **trường dùng chung**; có `groups` thì mọi ô phải có `group` nằm trong
  `groups` (`422`). Ô thiếu ảnh hiện khung giữ chỗ (icon lớn) cùng chiều cao.
- Database đã seed nhận hai không gian qua migration `032_facilities_spaces.sql` (cùng lúc
  máy `cnc` / `laser` chuyển về ô `workshop`, menu thêm hai mục).

### equipment *(có ảnh — không bắt buộc, thiếu thì popup bỏ khung ảnh)* *(từ API 5)*

Thông số từng máy. *Từ API 27* máy không còn là nút trên thẻ: ảnh máy là các slide cuối của
carousel trong popup khu vực (bấm thẻ `facilities.items[]` có id bằng `facility` của máy), nút
"Xem thông số" dưới slide mở bảng. `listLabel` không còn hiện; `openLabel` chỉ còn là nhãn dự
phòng của nút thẻ khi thiếu `facilityGallery`.

| Trường | Kiểu |
|---|---|
| `listLabel`, `openLabel`, `specsTitle`, `source` | chữ(80) |
| `noSpecs` | chữ(300) — hiện khi máy không có dòng thông số nào |
| `close` | chữ(40) |
| `imageAlt` | chữ(200), `{name}` thay bằng tên máy |
| `sourceUrl` | URL `http(s)://` — mỗi ngôn ngữ trỏ trang của ngôn ngữ đó |
| `items[]` (≥ 1) | `{ id, facility, name: chữ(120), type: chữ(80), specs[] }` |
| `items[].specs[]` (≤ 30, **được rỗng**) | `{ id, label: chữ(80), detail: chữ(300) }` |

- `facility` là **trường dùng chung** và phải là id có trong `facilities.items` (ràng
  buộc toàn trang). Hệ quả: xoá một ô ở `facilities` khi còn máy trỏ tới bị `422`.
- Giá trị thông số tên là `detail` chứ không phải `value`: `value` đã là trường dùng
  chung (số liệu của `stats`), đặt trùng tên là bị đòi bằng nhau giữa VI và EN.
- Database seed trước ngày có section này nhận nó qua migration
  `006_equipment_content.sql`; ảnh máy thì qua `npm run seed:images`.

### facilityGallery *(có ảnh — scope `facility-photo`)* *(từ API 27)*

Bộ ảnh của từng khu vực, hiện trong carousel 3D (coverflow) của popup mở khi bấm thẻ khu ở
section Thiết bị. Thứ tự slide: ảnh của ô `facilities.items[]` → các ảnh này (đúng thứ tự mảng)
→ ảnh từng máy (`equipment`).

| Trường | Kiểu |
|---|---|
| `cta`, `previous`, `next`, `goTo`, `specsShow`, `specsHide` | chữ(60) — `goTo` có `{n}` |
| `counter` | chữ(40), `{n}` / `{total}` |
| `empty` | chữ(200) — hiện khi khu không có slide nào |
| `close` | chữ(40) |
| `photoAlt` | chữ(200), `{title}` thay bằng tên khu — alt của ảnh không có chú thích |
| `items[]` (≤ 120, **được rỗng**) | `{ id, facility, caption?: chữ(160) }` |

- `facility` là **trường dùng chung** và phải là id có trong `facilities.items` (`422`); xoá
  một khu còn ảnh trỏ tới bị `422`. `caption` dịch, tuỳ chọn.
- Mục chưa gắn ảnh: cảnh báo, carousel bỏ qua.
- Database đã seed nhận section qua migration `034_facility_gallery.sql`; ảnh mẫu
  (`workshop-laser`) qua `npm run seed:images`.

### projects *(có ảnh)* *(từ API 7)*

`eyebrow` chữ(80) · `title` chữ(120) · `description` chữ(400) · `imageAlt` chữ(200),
`{title}` thay bằng tên dự án · `previous`, `next`, `goTo` chữ(80) — nhãn trợ năng của
vòng xoay 3D *(từ API 8)* · `statuses`: record `id → chữ(40)` (nhãn trạng thái) ·
`items[]` (≥ 1): `{ id, title: chữ(120), description: chữ(400), status? }`.

- `status` **tuỳ chọn** và là trường dùng chung. Vắng = card không hiện nhãn; đó là
  trạng thái mặc định có chủ đích (trang gốc không ghi trạng thái dự án). Có thì phải
  là một khoá của `statuses` (ràng buộc toàn trang), và **không được là chuỗi rỗng** —
  gửi `"status": ""` là `422`; muốn gỡ thì bỏ hẳn khoá.
- Database seed trước ngày có section này nhận nó qua migration
  `008_projects_section.sql` (kèm mục "Dự án" trong menu FabLab và footer) và
  `009_projects_carousel_labels.sql` (ba nhãn trợ năng); ảnh qua
  `npm run seed:images`.

### partners *(có ảnh — không bắt buộc, thiếu thì hiện tên)*

`eyebrow` chữ(80) · `title` chữ(120) · `description` chữ(400) · `logoAlt` chữ(200) ·
`items[]`: `{ id, name: chữ(160) }`.

### activities *(có ảnh, có video)*

| Trường | Kiểu |
|---|---|
| `eyebrow` | chữ(80) |
| `title` | chữ(120) |
| `description` | chữ(400) |
| `imageAlt` | chữ(200) |
| `previous`, `next`, `goTo` | chữ(60) |
| `pause`, `play` | chữ(60) — nút dừng/phát của banner tự chạy *(từ API 9)* |
| `registerCta` | object `{ idLoai: chữ(60) }`, tuỳ chọn — nhãn nút đăng ký trên từng slide theo `kind` ("Đăng ký cuộc thi / Workshop / hội thảo"), cũng là tiêu đề form sự kiện. Loại không có nhãn thì không có nút (`partnership` cố ý không có) *(từ API 22; database đã seed nhận qua migration `024_event_registration.sql`)* |
| `joinMember` | chữ(60), tuỳ chọn — **không còn dùng từ API 22** (nút "Trở thành thành viên FabLab ngay" của API 18–21, migration 024 xoá khỏi database). Giữ trong schema để khôi phục bản lịch sử cũ vẫn hợp lệ |
| `viewDetails`, `detailLink`, `closeDetails` | chữ(60), tuỳ chọn — nút "Xem chi tiết" của banner Cuộc thi, link trang ngoài và nút đóng trong popup *(từ API 19; database đã seed nhận qua migration `022_activity_details.sql`; vắng `viewDetails` thì không có nút)* |
| `timeLabel`, `venueLabel`, `feeLabel` | chữ(40), tuỳ chọn — nhãn đọc (ẩn, cho trình đọc màn hình) của dòng giờ · địa điểm · chi phí trên thẻ sự kiện *(từ API 24; database đã seed nhận qua migration `026_workshops_2026.sql`)* |
| `kinds` | object `{ idLoai: chữ(40) }` — nhãn của từng loại |
| `groups[]` (≥ 1) | `{ id, title: chữ(120), description: chữ(400), kinds: [idLoai], videoBanner?: boolean }` |
| `items[]` | `{ id, title: chữ(200), description: chữ(600), date, kind, details?: chuỗi ≤ 3000, link?: "https://…", registerClosed?: true, time?: chữ(120), venue?: chữ(120), fee?: chữ(120), registerAction?: "form" \| "link", formId?, registerUrl?: "https://…" }` |

- `date`: chuỗi ≤ 60 ký tự, **được rỗng** (vài hoạt động thật không có ngày).
- `time` / `venue` / `fee` *(từ API 24, chữ dịch, tuỳ chọn)*: giờ, địa điểm, chi phí — hiện dưới mô tả thẻ sự kiện, mỗi dòng một icon. Vắng = nguồn không ghi, trang bỏ dòng đó.
- `registerClosed` *(từ API 22, trường dùng chung)*: `true` = "Đóng đăng ký" — trang ẩn nút đăng ký của mục đó và `POST /api/registrations` từ chối (`422 event`). Vắng = đang nhận đăng ký.
- `registerAction` / `formId` / `registerUrl` *(từ API 30, trường dùng chung)*: nút đăng ký của mục mở gì. Vắng = form đăng ký sự kiện có sẵn (`POST /api/registrations`, `kind: "event"`); `"form"` = [form tự tạo](#forms-từ-api-23) `formId` (bài gửi ghi kèm hoạt động, xem [`POST /api/forms/:id`](#post-apiformsid)); `"link"` = trang ngoài `registerUrl` (chỉ http/https — Google Form…), mở tab mới. Có `registerAction` thì `POST /api/registrations` cho mục đó trả `422 event`. Ràng buộc: `"form"` mà form không có trong `forms.items` là lỗi — nên xoá form đang được một hoạt động trỏ tới bị chặn; form đang đóng nhận là cảnh báo (nút tự ẩn); `"link"` thiếu `registerUrl` là lỗi. Không cần migration: vắng = hành vi cũ.
- `details` (dịch) / `link` (dùng chung, chỉ http/https): nội dung popup "Xem chi tiết" của khối Cuộc thi *(từ API 19)*. Đoạn cách nhau bằng dòng trống. Bản seed không có — vắng thì popup chỉ hiện poster + mô tả. Tên `link` chứ không phải `href` vì `href` buộc trỏ neo có thật.
- Khối chứa hoạt động suy từ `kind`: `kind` phải có nhãn trong `kinds` **và** phải nằm
  trong `kinds` của một khối nào đó.
- `groups[].id` sinh ra neo (`#competitions`, `#events`) mà menu trỏ tới — xoá khối đang
  được menu dùng là `422`.
- `groups[].videoBanner` *(từ API 10)*: khối hiện dạng **banner video tràn màn hình**
  (Cuộc thi). Trường dùng chung — phải bằng nhau giữa VI và EN. Vắng = banner ảnh.
- Video nền của từng hoạt động **không nằm trong JSON section** — gắn qua trường `videos`
  của `PUT`, y như ảnh. Trang công khai nhận nó thành `items[].video:
  { url, width, height, duration }` (chỉ trên mục có video).
- Database đã seed nhận `pause`/`play` qua migration `010_activities_banner_labels.sql`,
  cờ `videoBanner` của khối `competitions` qua `012_competitions_video_banner.sql`.

### team *(có ảnh — thiếu thì hiện chữ cái đầu)*

`eyebrow` chữ(80) · `title` chữ(120) · `description` chữ(400) · `photoAlt` chữ(200) ·
`previous`, `next` chữ(80), tuỳ chọn *(từ API 25)* ·
`members[]` (≥ 1): `{ id, name: chữ(120), role: chữ(120), education: chữ(160), lead?: true }`

- `lead`: chỉ `true` hoặc **vắng hẳn** (gửi `false` là `422`). **Đúng một** người có `lead`.
- `name` giống hệt nhau giữa VI và EN.
- `previous` / `next`: nhãn đọc của hai nút ← → dưới dải thành viên. Vắng thì trang không
  vẽ hai nút (dải vẫn vuốt / kéo được). Database đã seed nhận qua migration
  `030_news_team_hotline.sql`.

### testimonials

`eyebrow` chữ(80) · `title` chữ(200) · `previous`, `next`, `goTo` chữ(80) ·
`items[]` (≥ 1): `{ id, quote: chữ(600), name: chữ(120), role: chữ(160) }`.

### finalCta

`title` chữ(120) · `description` chữ(400) · `buttons[]` (≤ 3) [nút](#nút-do-admin-tạo-từ-api-23) trên nền
tối *(từ API 23)* · `primaryCta`, `secondaryCta` chữ(40) tuỳ chọn — nút cũ (vắng `buttons` thì nút chính
mở form đăng ký, nút phụ trỏ `#contact`).

### register

Chữ của form đăng ký. Toàn bộ là chữ dịch, không có mảng. Các khoá cấp một bên dưới
thuộc tab **Khóa học**; tab **Thành viên FabLab** nằm ở `member` *(từ API 12)*.

| Trường | Kiểu |
|---|---|
| `title` | chữ(80) |
| `description` | chữ(300) |
| `course`, `studentHeading`, `studentName`, `studentGrade`, `school`, `parentHeading`, `parentName`, `phone`, `email`, `note` | chữ(60) |
| `courseNone`, `studentGradeHint` | chữ(80) |
| `notePlaceholder`, `errorSummary` | chữ(120) |
| `required`, `optional`, `close` | chữ(30) |
| `consent` | chữ(300) |
| `privacy` | chữ(800) |
| `submit`, `submitting` | chữ(40) |
| `errors` | `{ required, phone, email, consent, tooLong, birthYear, role: chữ(120), rateLimited, paused, network, age: chữ(200) }` — `age`, `birthYear`, `role` từ API 12 |
| `success` | `{ title: chữ(80), message: chữ(300), close: chữ(30) }` — dùng chung hai tab |
| `tabs` | `{ label: chữ(60), member, course: chữ(40) }` — nhãn nhóm tab (trình đọc màn hình) và hai tab *(từ API 12)* |
| `member` | `{ description: chữ(300), ageNote: chữ(200), heading, fullName, birthYear, role, roleNone, organization, interests: chữ(60), birthYearHint: chữ(80), notePlaceholder: chữ(120), consent: chữ(300), privacy: chữ(800) }` *(từ API 12)* |
| `memberRoles` | Object **đúng 5 khoá cố định** `eiu-student`, `eiu-staff`, `student`, `worker`, `other` → chữ(60) *(từ API 12)* |
| `memberInterests` | Object **đúng 6 khoá cố định** `3d-printing`, `laser`, `cnc`, `electronics`, `robotics`, `other` → chữ(60) *(từ API 12)* |
| `event` | Tuỳ chọn — `{ description: chữ(300), eventLabel, heading, fullName, birthYear, organization, parentName: chữ(60), birthYearHint: chữ(80), parentNote: chữ(300), notePlaceholder: chữ(120), consent: chữ(400), privacy: chữ(800) }`: form đăng ký sự kiện (không tab; tiêu đề là `activities.registerCta[kind]`). Vắng thì trang không vẽ nút đăng ký sự kiện *(từ API 22, migration 024; kèm `errors.event: chữ(200)` tuỳ chọn)* |

Token `{email}` / `{phone}` được thay bằng `footer.contact.*`, `{count}` bằng số mục lỗi.
Section này được thêm sau ngày seed, nên database cũ nhận nó qua migration
[004_register_content.sql](../server/db/migrations/004_register_content.sql); phần tab
Thành viên qua [015_register_member_content.sql](../server/db/migrations/015_register_member_content.sql)
(đổi `title` "Đăng ký khóa học" → "Đăng ký" chỉ khi còn nguyên văn cũ). Bảng
`registration` có cột `kind` từ [014_registration_kind.sql](../server/db/migrations/014_registration_kind.sql).

### footer

| Trường | Kiểu |
|---|---|
| `description` | chữ(400) |
| `copyright` | chữ(200) |
| `columns[]` | `{ id, title: chữ(60), links: [{ id, label: chữ(80), href }] }` |
| `contact` | `{ title: chữ(60), address: chữ(200), email: chữ(120), phone: chữ(60) }` |
| `social` | `{ title: chữ(60), items: [{ id, label: chữ(80), href }] }` — mục id `facebook` / `zalo` (href khác `#`) còn hiện thành nút nổi góc phải trang; Zalo thêm ở migration 031 |

### seasonal *(từ API 13 — có ảnh popup và ảnh trang trí; họa tiết từ API 14)*

Sự kiện mùa (Tết, Trung Thu, Noel…): popup quảng cáo + bảng màu của cả trang. Trang chọn
mục **đầu tiên** có `enabled` và `start ≤ hôm nay ≤ end` (ngày giờ Việt Nam, gồm cả hai đầu),
hoặc có `now` *(từ API 15)* thì chỉ cần chưa qua `end`;
`/?season=<id>` ép một mục để xem thử. Database cũ nhận section qua
[016_seasonal_section.sql](../server/db/migrations/016_seasonal_section.sql) (ba mục mẫu đang tắt);
nhãn nút tắt hiệu ứng và họa tiết của ba mục mẫu qua
[018_seasonal_motif.sql](../server/db/migrations/018_seasonal_motif.sql); mục mẫu Halloween
(đang tắt) qua [019_seasonal_halloween.sql](../server/db/migrations/019_seasonal_halloween.sql).
`"halloween"` của `motif` có từ API 16. Từ API 17 `motif` còn nhận id một họa tiết tự tạo trong section [`motifs`](#motifs-từ-api-17).

| Trường | Kiểu |
|---|---|
| `close` | chữ(40) — nhãn nút × (trình đọc màn hình) |
| `dismiss` | chữ(40) — nút phụ của popup |
| `effectOff` / `effectOn` | chữ(40) — *(từ API 14)* nhãn nút tắt / bật hạt rơi (trình đọc màn hình) |
| `items[]` | `{ id, name: chữ(80), enabled?: true, now?: true, popup?: true, start, end: "YYYY-MM-DD", title: chữ(120), body: chữ(500), ctaAction: "none" | "register" | "link" | "form" | "popup", formId?, popupId?, ctaLabel: chuỗi ≤40 (được rỗng), href, colorPrimary?, colorSurface?, colorDark?, colorAccent?: "#rrggbb", motif?: "snow" | "mai" | "dao" | "lantern" | "confetti" | "halloween", fall?: true }` — từ API 17 `motif?` là id (bộ có sẵn hoặc `motifs.items[].id`) |

Dùng chung (bằng nhau giữa VI và EN): `enabled`, `now`, `popup`, `start`, `end`, `ctaAction`,
`href`, bốn khoá màu, `motif`, `fall`. `motif` là bộ họa tiết vẽ sẵn (vật trang trí trên
nút chính + hạt rơi); `fall` bật hạt rơi trên trang. Màu ghi đè biến CSS lúc chạy: `colorPrimary` → `--color-signal`,
`colorSurface` → `--color-wash`, `colorDark` → `--color-navy`, `colorAccent` →
`--color-ember`; vắng = giữ màu mặc định. Mã màu được chuẩn hoá về chữ thường.

Ràng buộc (invariants): lỗi khi `start > end`, khi có nút mà `ctaLabel` rỗng, khi
`ctaAction: "link"` mà `href` là `#` hoặc trỏ tới neo không có thật. Cảnh báo khi hai mục
đang bật trùng ngày, khi tương phản dưới 4.5:1 (chữ trắng trên `colorDark`;
`colorPrimary` trên `colorSurface`), khi mục đang bật có popup mà chưa có ảnh popup, khi bật `fall` mà chưa chọn `motif`. Lỗi
*(từ API 17)* khi `motif` không phải bộ có sẵn và không có trong `motifs.items` — vì vậy
xoá một họa tiết đang được sự kiện dùng bị chặn. *(Từ API 23)* `ctaAction` nhận thêm `"form"` / `"popup"`
(mở [form](#forms-từ-api-23) / [popup](#popups-từ-api-23) tự tạo theo `formId` / `popupId`) — lỗi khi đích không có.

### motifs *(từ API 17)*

Thư viện họa tiết tự tạo cho sự kiện mùa. Không hiện thành khối nào trên trang; sự kiện trỏ
tới một mục qua `seasonal.items[].motif`. Database cũ nhận section qua
[020_motifs_section.sql](../server/db/migrations/020_motifs_section.sql) (một mẫu `tuyet-day`,
không gắn vào sự kiện nào).

| Trường | Kiểu |
|---|---|
| `shapes[]` | `{ id, name: chữ(60) }` — tối đa 40; ảnh (PNG nền trong suốt) đi qua `images` của lượt lưu, scope `motif-shape` |
| `items[]` | `{ id, name: chữ(60), particles: [{ id, shape, weight: 1–100, sizeMin: 4–64, sizeMax: 4–64, flap?: true }] (1–6 dòng), direction: "down" \| "up", motion: "spin" \| "tilt" \| "flip" \| "drift", speedMin, speedMax: 2–200 (px/giây), sway: 0–80 (px), density: 10–300 (%), ornamentShape?, ornamentCorner: "left" \| "right" \| "both", ornamentSize: 12–32 }` — tối đa 40 |

`shape` / `ornamentShape` là id hình có sẵn (`snowflake`, `snowdot`, `mai`, `maiPetal`, `dao`,
`daoPetal`, `lantern`, `confettiRect`, `confettiDot`, `confettiCurl`, `bat`, `pumpkin`) hoặc
`img:<id trong shapes>`. Mọi trường trừ `name` dùng chung giữa VI và EN.

Ràng buộc (invariants): lỗi khi id họa tiết trùng id bộ có sẵn, khi `shape` tra hụt (hình có
sẵn không có, hoặc `img:` không có trong `shapes`), khi `sizeMin > sizeMax` hoặc
`speedMin > speedMax`. Cảnh báo khi ảnh `img:` chưa gắn file (loại hạt đó không rơi).

`GET /api/admin/meta` trả thêm `motifs: { shapes, items }` (bản VI, có ảnh) cho ô chọn họa
tiết và khung xem trước của section Sự kiện mùa.

### Nút do admin tạo *(từ API 23)*

Một hình dạng cho mọi chỗ có nút: `nav.buttons`, `hero.buttons`, `finalCta.buttons`,
`popups.items[].buttons`. Database cũ nhận nút qua
[025_actions_forms_popups.sql](../server/db/migrations/025_actions_forms_popups.sql): chữ đang có
giữ nguyên, hành động y như mã cũ (Hero → `#courses` / `#facilities`, cuối trang → mở form đăng
ký / `#contact`, thanh menu → mở form đăng ký).

```json
{ "id": "khoa", "label": "Đăng ký khóa này", "style": "secondary", "action": "register",
  "registerKind": "course", "courseId": "thien-nhien" }
```

| Trường | Kiểu |
|---|---|
| `id` | id — id thống kê lượt bấm là `<slot>-<id>` (`hero-primary`, `final-secondary`, `nav-register`, `nav-drawer-register`, `popup-<id popup>-<id nút>`) |
| `label` | chữ(40), dịch |
| `style` | `"primary"` \| `"secondary"` — **ngữ nghĩa**, không phải tên class: nền sáng → nút đặc / nút viền, khối cuối trang (nền tối) → nút trắng / viền trắng |
| `arrow` | `true` hoặc vắng — mũi tên → sau chữ |
| `action` | `"register"` (form đăng ký có sẵn) \| `"form"` (form tự tạo) \| `"popup"` (popup tự tạo) \| `"link"` |
| `registerKind` | `"member"` \| `"course"`, tuỳ chọn (register) — vắng = tab người xem dùng lần trước |
| `courseId` | id khóa học, tuỳ chọn (register + course) — vắng = "cần tư vấn" |
| `formId` / `popupId` | id trong `forms.items` / `popups.items` (form / popup) |
| `href` | href (link). `https://…` mở tab mới |

Các trường hành động đều tuỳ chọn ở schema; "hành động nào cần trường nào" là ràng buộc
toàn trang. Trang tự ẩn nút không còn đích: link vào khối đang tắt, form `closed`, form /
popup không có. Dashboard chỉ hiện ô của đúng hành động và bỏ khoá của ô đang ẩn lúc lưu.

Lượt lưu trỏ tới form / popup không có — hoặc xoá form / popup đang có nút trỏ tới — bị chặn
(phản hồi thật trên bản sao):

```json
{"error":"noi dung vi pham rang buoc cua trang","invariants":["popups.items[popup-mau].buttons[gop-y]: form 'gop-y' khong co trong forms.items -> nut chet"]}
```

### popups *(từ API 23)*

Popup tự tạo — chỉ mở khi người xem bấm một nút `action: "popup"`, không tự hiện (đó là việc
của `seasonal`). Ảnh qua `images` của lượt lưu, scope `popup`.

| Trường | Kiểu |
|---|---|
| `close` | chữ(40) — nhãn nút × (trình đọc màn hình) |
| `items[]` (≤ 30) | `{ id, title: chữ(120), body: chuỗi ≤1000 (được rỗng; dòng trống tách đoạn), buttons: [nút] (≤ 2) }` |

Lỗi khi nút của popup trỏ vào chính popup đó.

### forms *(từ API 23)*

Form tự tạo. Bài gửi vào bảng `form_submission` qua [`POST /api/forms/:id`](#post-apiformsid).
Mọi form có sẵn ô năm sinh và ô đồng ý (không nằm trong `fields`).

| Trường | Kiểu |
|---|---|
| `birthYear`, `parentName`, `selectPlaceholder` | chữ(60) — nhãn chung |
| `birthYearHint`, `invalid` | chữ(120) |
| `parentNote` | chữ(300) — ghi chú cho người dưới 16 tuổi |
| `adultOnly`, `closedMessage` | chữ(200) — ghi chú form chỉ nhận từ 16 tuổi (cũng là chữ lỗi tuổi); báo form đã đóng |
| `items[]` (≤ 30) | `{ id, title: chữ(120), description: chuỗi ≤500, submitLabel: chữ(40), successTitle: chữ(120), successBody: chữ(500), consent: chữ(400), privacy: chữ(800), allowMinors?: true, closed?: true, fields: [ô] (1–20) }` |
| ô | `{ id, label: chữ(120), help: chuỗi ≤200, fieldType: "text" \| "textarea" \| "phone" \| "email" \| "number" \| "date" \| "select" \| "multiselect" \| "checkbox", required?: true, options?: [{ id, label: chữ(80) }] (≤ 30, chỉ select / multiselect) }` |

`{email}` trong `privacy` được thay bằng email ở chân trang. Chữ lỗi chung, nút "đang gửi" và
nút đóng mượn section `register`. Ràng buộc: lỗi khi ô chọn không có lựa chọn, khi ô không
phải ô chọn mà có `options`; cảnh báo khi form không có ô `phone` hay `email`, khi nút trỏ form
đang `closed` (nút tự ẩn).

### chatbot *(từ API 28)*

Trợ lý ảo FabBot. Không phải khối của trang (không có trong `PAGE_SECTIONS`, không có neo): nút
mở nổi ở góc dưới-trái. FabBot tra cứu ngay trên trình duyệt trong nội dung đã ráp của CẢ trang
(`src/lib/chatbot/`) — section này chỉ giữ chữ của khung chat và bộ câu hỏi thường gặp.

| Trường | Kiểu |
|---|---|
| `disabled?` | `true` = ẩn nút mở và khung chat. Vắng = bật. Phải bằng nhau giữa VI/EN |
| `name`, `you` | chữ(40) / chữ(30) — tên trợ lý; tên người hỏi đọc cho trình đọc màn hình |
| `tagline`, `launcherLabel`, `placeholder`, `close`, `reset` | chữ(80) / chữ(60–80) |
| `bubble`, `thinking` | chữ(120) — bong bóng chào cạnh nút mở (một lần mỗi phiên + khi rê chuột vào nút); báo "đang trả lời" |
| `nudges?` *(từ API 29)* | `{ facilities?, projects?, courses?, activities?, team?, contact? }`, mỗi khoá chuỗi ≤ 140 ký tự — câu bong bóng nói khi khách xem tới khối đó (mỗi khối một lần mỗi phiên, tối đa 4 lần nhắc mỗi lượt xem). Chuỗi rỗng / vắng = không nhắc. Cả object tuỳ chọn (bản lịch sử trước API 29). Vào database qua migration 038 (`rev` +2) |
| `greeting` | chữ(500) — lời chào đầu cuộc trò chuyện |
| `send` | chữ(30) |
| `privacy` | chữ(400) — dòng dưới ô nhập, hứa giữ câu hỏi tối đa 90 ngày (`CHAT_LOG_RETENTION_DAYS`) |
| `suggestions[]` (≤ 8) | `{ id, label: chữ(120) }` — bấm là hỏi đúng câu đó |
| `replies` | `{ greeting, thanks, fallback, results, contact, courses, coursesByStage, coursesInGroup, more, facilities, events, competitions, team, projects, partners, about, register }` — câu mẫu, có `{count}`, `{stage}`, `{group}`, `{lead}`, `{role}`, `{phone}` |
| `actions` | `{ viewCourse, viewArea, registerCourse, registerAdvice, registerMember, registerEvent, goTo, call, email, open }` — nhãn nút dẫn đường (`call` có `{phone}`) |
| `faq[]` (≤ 150) | `{ id, question: chữ(200), answer: chữ(1500), keywords?: chữ(300), href?: href }` — `keywords` là cách hỏi khác, cách nhau bằng dấu phẩy; `href` thành nút "Xem trên trang" |

Trường dùng chung: `id`, `href`. Section vào database đã seed qua migration 036 (chốt theo từng
ngôn ngữ, `rev` +2).

### Ràng buộc toàn trang (bước 9)

Kiểm trên bản đã ráp của **cả trang**, nên bắt được lỗi mà schema một section không
thấy. Danh sách đầy đủ ở [invariants.js](../server/content/invariants.js).

| Loại | Luật |
|---|---|
| Lỗi (chặn) | `id` trùng trong cùng mảng |
| Lỗi | Trường dùng chung khác nhau giữa VI/EN; tên thành viên khác nhau |
| Lỗi | `group` / `level` / `stage` / `topic` / `icon` của khóa học không tra được |
| Lỗi | `kind` hoạt động không có nhãn, hoặc không khối nào nhận |
| Lỗi | Không đúng một `lead` |
| Lỗi | `stats.items[].value` không phải số |
| Lỗi | `href` `#neo` trỏ tới neo không có trên trang (menu, footer) |
| Lỗi | Mục menu có cả `href` lẫn `children`, hoặc không có cả hai |
| Lỗi | `equipment.items[].facility` không phải id trong `facilities.items` |
| Lỗi | `facilityGallery.items[].facility` không phải id trong `facilities.items` *(từ API 27)* |
| Lỗi | Có `facilities.groups` nhưng `facilities.items[].group` không phải id trong đó *(từ API 26)* |
| Lỗi | `projects.items[].status` có mặt nhưng không phải khoá của `projects.statuses` |
| Lỗi | Nút (`nav` / `hero` / `finalCta` / popup) hoặc nút popup sự kiện mùa: trỏ form / popup / khóa học không có; link mà href rỗng hay `#`; popup trỏ chính nó; nhãn rỗng *(từ API 23)* |
| Lỗi | Ô chọn của form tự tạo không có lựa chọn *(từ API 23)* |
| Lỗi | `chatbot.disabled` khác nhau giữa VI/EN; `chatbot.faq[].href` `#neo` trỏ tới neo không có *(từ API 28)* |
| Cảnh báo | Khóa học / thiết bị / dự án / hoạt động / hero chưa có ảnh (khung ảnh trống) |
| *(không báo)* | Đối tác / thành viên / máy chưa có ảnh — trang có bản dự phòng (tên bằng chữ, chữ cái đầu) |
| Cảnh báo | Khóa học kiểu cấp độ không có icon tra theo `id` |

---

## 8. Thư viện ảnh

Thư viện chứa cả **video nền** (MP4) từ API 10 — cùng bảng, cùng route, phân biệt bằng
`kind`.

### `GET /api/admin/media`

Mọi ảnh và video, mới nhất trước, kèm nơi đang dùng.

```json
{"items":[
  {"id":60,"url":"/media/anh-thu.b31f757e.jpg","filename":"anh-thu.b31f757e.jpg",
   "mime":"image/jpeg","kind":"image","duration":null,"bytes":4077,"width":1600,"height":800,"origin":"upload",
   "sourceNote":"anh thu nghiem","createdAt":"2026-09-15T04:33:25.188Z",
   "usages":[{"scope":"team","itemId":"tuan","section":"team","label":"Đỗ Nguyễn Anh Tuấn"}]},
  …
]}
```

`origin`: `seed` (nạp lúc `npm run seed`) hoặc `upload`. `kind`: `image` hoặc `video`;
`duration` (giây) chỉ video có. `usages` rỗng = không ai dùng, xoá được. Video đang
dùng có `scope` `activity-video`. `scope` `singleton` với `itemId` `logo` là logo trang, không thuộc
section nào.

### `POST /api/admin/media`

Tải **một** ảnh hoặc video. Thân là **byte thô của file**, không phải `multipart/form-data`.

| Header | Giá trị |
|---|---|
| `Content-Type` | `image/jpeg`, `image/png`, `image/webp`, hoặc `video/mp4` *(từ API 10)* — phải đúng, máy chủ không đoán |
| `x-filename` | Tên file gốc, **đã `encodeURIComponent`** (chỉ để đặt tên file dễ đọc) |
| `x-csrf-token`, `Origin` | như mọi route ghi |

Ảnh tối đa **15 MB**, **50 triệu điểm ảnh**. Video tối đa **40 MB**.

```bash
curl -s -b $JAR -H "$O" -H "x-csrf-token: $CSRF" \
  -H 'content-type: image/jpeg' \
  -H 'x-filename: anh%20th%E1%BB%AD.jpg' \
  --data-binary @anh-thu.jpg \
  $D/api/admin/media
```

Máy chủ xử lý trước khi lưu:

1. Xoay theo hướng EXIF.
2. Thu cạnh dài về **tối đa 1600 px** (không phóng to ảnh nhỏ).
3. **Xoá toàn bộ metadata** — EXIF, toạ độ GPS. Đã kiểm: ảnh gốc có EXIF, file lưu không còn.
4. PNG, và WebP có kênh trong suốt → **PNG**; còn lại → **JPEG** chất lượng 82.
5. Băm sha256 **bản đã xử lý**; tên file `<ten-khong-dau>.<8 ky tu bam>.<jpg|png>`.

**Video (`video/mp4`)** — máy chủ không có ffmpeg nên **không chuyển mã, không nén**:

1. Chỉ nhận MP4 có hình **H.264** (`avc1`/`avc3`) — định dạng duy nhất mọi trình duyệt
   đều phát. HEVC (mặc định của iPhone) và `.mov` bị từ chối kèm hướng dẫn xuất lại.
2. **Xoá metadata vị trí**: hộp `udta`, `meta`, `uuid` ở cấp file, trong `moov` và trong
   từng `trak` được đổi thành `free` và ghi đè 0 — kích thước và mọi offset giữ nguyên
   nên video vẫn phát. Đã kiểm: file có `©xyz` (GPS kiểu Android) → file lưu không còn.
3. Đọc kích thước hiển thị (đã tính xoay của video quay dọc) và `duration`.
4. Băm **sau** bước 2; tên file `<ten-khong-dau>.<8 ky tu bam>.mp4`.

**201** — ảnh mới:

```json
{"created":true,
 "item":{"id":60,"url":"/media/anh-thu.b31f757e.jpg","filename":"anh-thu.b31f757e.jpg","mime":"image/jpeg",
         "bytes":4077,"width":1600,"height":800,"origin":"upload","sourceNote":null,
         "createdAt":"2026-09-15T04:33:25.188Z","usages":[]},
 "original":{"bytes":17844}}
```

**200** — cùng nội dung đã có trong thư viện: trả **ảnh cũ**, `"created": false`, không
tạo bản sao.

| Mã | Thân |
|---|---|
| `415` | `{"error":"chi nhan anh JPEG, PNG, WebP (dat Content-Type dung kieu anh)"}` — sai `Content-Type` hoặc thân rỗng |
| `415` | `{"error":"file khong phai anh hop le, hoac qua nhieu diem anh"}` — đúng header nhưng byte không phải ảnh |
| `415` | `{"error":"khong phai file MP4 hop le"}` / `{"error":"ma hinh 'hvc1' khong phat duoc tren moi trinh duyet — xuat lai thanh MP4 H.264 (video iPhone mac dinh la HEVC)"}` / `{"error":"file .mov (QuickTime) — xuat lai thanh MP4 H.264 truoc khi tai len"}` |
| `413` | Ảnh 15–40 MB: `{"error":"anh qua lon (toi da 15 MB)"}`; trên 40 MB: `{"error":"entity.too.large"}` (xem [mã lỗi chung](#3-mã-lỗi-chung)) |

Tải lên chỉ thêm vào thư viện. Muốn nó hiện trên trang thì gắn qua trường `images`
(hoặc `videos`) của [`PUT` section](#put-apiadmincontentsection).

### `PATCH /api/admin/media/:id`

Sửa ghi chú nguồn.

```json
{ "sourceNote": "Ảnh chụp tại FabLab, 03/2026" }
```

Chuỗi được cắt khoảng trắng, tối đa 300 ký tự; chuỗi rỗng hoặc `null` = xoá ghi chú.
Trả `{ "item": {…} }` như trên.

| Mã | Thân |
|---|---|
| `400` | `{"error":"can id anh va sourceNote (chuoi hoac null)"}` |
| `404` | `{"error":"khong co anh nay"}` |

### `DELETE /api/admin/media/:id`

Chỉ xoá được ảnh **không mục nào đang dùng**.

```json
{"ok":true}
```

```json
// 409 — gỡ ảnh khỏi các mục này trước
{"error":"anh dang duoc dung, go khoi cac muc truoc",
 "usages":[{"scope":"team","itemId":"tuan","section":"team","label":"Đỗ Nguyễn Anh Tuấn"}]}

// 404
{"error":"khong co anh nay"}
```

Xoá file ở `DATA_DIR/media/`; bản đã chép vào `public/media/` từ lần build trước được
giữ lại cho bản chạy offline.

---

## 9. Popup chi tiết khóa học

Nội dung popup (`courses.details`) lưu riêng, mỗi (khóa học, ngôn ngữ) có tới ba bản,
bản sau đè bản trước:

| Bản | Nguồn | Ghi qua API? |
|---|---|---|
| `scraped` | bóc từ trang khóa học của trường | không |
| `handwritten` | viết tay từ catalogue chính thức | không |
| `overridden` | admin sửa từ dashboard | **có — chỉ bản này** |

Nhờ vậy sửa từ dashboard không phá bản gốc; gỡ bản sửa là trang quay về bản gốc.

### `GET /api/admin/course-details/:id`

```json
{
  "courseId": "cnc",
  "exists": true,
  "vi": {
    "scraped": { "audience": "học sinh từ 16 – 18 tuổi", "overview": ["…"], "knowledge": ["…"], … },
    "handwritten": { "curriculum": ["…", "…", "…", "…"] },
    "overridden": null,
    "effective": { "curriculum": ["…"] },
    "overriddenAt": null
  },
  "en": { … cùng dạng … }
}
```

| Trường | Ý nghĩa |
|---|---|
| `exists` | Khóa học có trên trang không (có thể còn bản gốc của khóa đã xoá) |
| `effective` | Bản đang hiện trên trang = bản có thứ tự cao nhất đang có |
| `overriddenAt` | Thời điểm sửa gần nhất, `null` nếu chưa sửa |

`400 {"error":"id khoa hoc khong hop le"}` nếu id sai định dạng.

### `PUT /api/admin/course-details/:id`

**Bắt buộc gửi cả `vi` và `en`**. Mỗi khoá là object bản sửa, hoặc `null` để **gỡ bản
sửa** của ngôn ngữ đó.

```json
{
  "vi": { "curriculum": ["Buổi 1: giới thiệu", "Buổi 2: …"] },
  "en": null
}
```

Object bản sửa (strict, mọi trường tuỳ chọn):

| Trường | Kiểu |
|---|---|
| `overview`, `knowledge`, `skills`, `curriculum` | mảng ≤ 60 dòng, mỗi dòng chuỗi không rỗng ≤ 1000 ký tự |
| `audience` | chuỗi không rỗng ≤ 300 ký tự |
| `sourceUrl` | URL `http(s)` |
| `viOnly` | chỉ `true` |

Bản sửa **thay nguyên** bản gốc, không trộn từng trường: gửi `{ "curriculum": [...] }`
thì popup chỉ còn mục "Nội dung khóa học".

**200** — trả lại cấu trúc như `GET` cùng `rev` công khai mới:

```json
{"ok":true,"rev":43,"courseId":"cnc","vi":{…},"en":{…}}
```

| Mã | Thân |
|---|---|
| `400` | `{"error":"id khoa hoc khong hop le"}` |
| `400` | `{"error":"phai gui ca vi va en (null = go ban sua, quay ve ban goc)"}` |
| `404` | `{"error":"khong co khoa hoc nay tren trang","courseId":"khong-co"}` |
| `422` | `{"error":"noi dung khong hop le","vi":[{path,message}],"en":[…]}` |

Khác với `PUT` section, **có chủ đích**: không kiểm đối xứng VI/EN, không có `rev` gửi
lên, **không có lịch sử** (bản gốc luôn còn nên "khôi phục" là gửi `null`).

---

## 10. Meta cho dashboard

### `GET /api/admin/meta`

Số liệu trang Tổng quan và danh sách cho các ô chọn.

```json
{
  "rev": 44,
  "updatedAt": "2026-09-15T04:33:25.986Z",
  "sections": [
    {"key":"nav","updatedAt":"2026-09-10T17:19:01.625Z","counts":{"links":4},"hasImages":false,"hidden":false},
    {"key":"hero","updatedAt":"2026-09-10T17:19:01.625Z","counts":{"floatingBadges":2},"hasImages":true,"hidden":false},
    …
  ],
  "anchors": ["about","activities","competitions","contact", …],
  "facilities": [{"id":"study","title":"Khu vực học tập và nghiên cứu"},{"id":"workshop","title":"Khu vực xưởng"}, …],
  "icons": { "course": ["automation","plastics","process", …], "pillar": [ … ], "facility": [ … ] },
  "media": {"total":59,"bytes":4554327,"unused":0},
  "overriddenDetails": 0,
  "recent": [{"id":17,"key":"team","savedAt":"2026-09-15T04:33:25.986Z","note":"khoi phuc tu 2026-09-15T04:33:25.630Z"}, …],
  "warnings": [],
  "forms": [{"id":"gop-y","title":"Góp ý / Liên hệ","closed":true,"submissions":1},{"id":"tre-em","title":"Đăng ký tham quan","closed":false,"submissions":1}],
  "popups": [{"id":"popup-mau","title":"Popup mẫu"}],
  "courses": [{"id":"the-gioi-robot","title":"Thế giới robot","group":"Khóa học STEM"}, …],
  "ctaLabels": {"hero-primary":"Hero — Khám phá khóa học","nav-drawer-register":"Thanh menu (điện thoại) — Đăng ký ngay","popup-popup-mau-gop-y":"Popup “Popup mẫu” — Gửi góp ý", …},
  "formSubmissions": {"total":2,"new":2},
  "registrations": {
    "total": 1, "new": 0, "last7d": 1,
    "recent": [{"id":1,"createdAt":"2026-09-18T04:47:50.335Z","studentName":"Nguyễn Minh An","courseId":"robotic-arm","courseTitle":"Cánh tay Robot","status":"contacted"}]
  },
  "analytics": {"views7d":1,"visitors7d":1}
}
```

| Trường | Ý nghĩa |
|---|---|
| `sections[].counts` | Số phần tử mỗi mảng cấp một (và `social.items`) |
| `anchors` | Mọi neo `#…` có thật trên trang — giá trị hợp lệ cho `href`. `null` nếu máy chủ không quét được mã nguồn |
| `icons` | Id icon có trong mã nguồn — giá trị hợp lệ cho `courses.items[].icon` |
| `media.unused` | Số ảnh không mục nào dùng |
| `overriddenDetails` | Số khóa học đang có bản sửa popup |
| `recent` | 10 lượt lưu gần nhất (mọi section) |
| `warnings` | Khác rỗng nghĩa là máy chủ **không quét được** `src/` — bộ kiểm href/icon đang tắt. Xem [DEPLOY.md](DEPLOY.md#3-vì-sao-cần-cả-repo-trên-máy-chủ-không-chỉ-dist) |
| `forms` / `popups` / `courses` | *(từ API 23)* đích cho ô chọn của nút ("Form mở ra", "Popup mở ra", "Chọn sẵn khóa học"); `forms[].submissions` = số bài gửi |
| `ctaLabels` | *(từ API 23)* id thống kê → nhãn của mọi nút do admin tạo đang có (trang Thống kê) |
| `formSubmissions.new` | *(từ API 23)* số bài gửi form trạng thái `new` — badge "Bài gửi form" |
| `registrations.new` | Số đăng ký trạng thái `new` — badge trên sidebar |
| `registrations.last7d` | Số đăng ký gửi trong 7 × 24 giờ qua |
| `registrations.recent` | 5 đăng ký mới nhất (khối "Đăng ký gần nhất" ở Tổng quan) |
| `analytics` | Lượt xem và lượt khách (theo ngày) của 7 ngày gần nhất, tính cả hôm nay |

Neo và icon quét từ **cùng nguồn** với bộ ràng buộc chặn lượt lưu, nên giá trị lấy từ
đây không bao giờ bị máy chủ từ chối.

---

## 11. Ví dụ trọn luồng bằng curl

Sửa một cảm nhận, tải ảnh, gắn cho một thành viên, rồi xác nhận trang công khai đổi.
Cần [`jq`](https://jqlang.org/) (`sudo apt install jq`).

> **Chạy thử trên bản sao database**, đừng chạy trên dữ liệu thật — lịch sử và `rev`
> không quay lại được:
>
> ```bash
> sqlite3 data/fablab.db ".backup /tmp/fablab-thu/fablab.db"
> cp -r data/media /tmp/fablab-thu/media
> DATA_DIR=/tmp/fablab-thu PORT=3101 SITE_ORIGIN=http://127.0.0.1:3101 npm run server
> ```
>
> Nhớ rằng mỗi lần đăng nhập tính vào giới hạn **5 lượt / 15 phút**.

```bash
D=http://127.0.0.1:3101
O="Origin: $D"
JAR=cookies.txt

# 1. Dang nhap, lay CSRF
curl -s -c $JAR -H "$O" -H 'content-type: application/json' \
  -d '{"username":"admin","password":"..."}' $D/api/auth/login
CSRF=$(awk '$6=="fablab_csrf"{print $7}' $JAR)

# 2. Doc section va rev hien tai
curl -s -b $JAR $D/api/admin/content/testimonials > t.json
jq '.rev' t.json

# 3. Sua cam nhan dau tien o CA HAI ngon ngu, giu nguyen rev de chong ghi de
jq '{vi, en, rev, note: "sua cam nhan dau"}
    | .vi.items[0].quote += " (đã sửa)"
    | .en.items[0].quote += " (edited)"' t.json > put.json

curl -s -b $JAR -H "$O" -H "x-csrf-token: $CSRF" -X PUT \
  -H 'content-type: application/json' --data-binary @put.json \
  $D/api/admin/content/testimonials
# {"ok":true,"section":"testimonials","rev":4,"warnings":[]}

# 4. Tai anh len thu vien
MID=$(curl -s -b $JAR -H "$O" -H "x-csrf-token: $CSRF" \
  -H 'content-type: image/jpeg' -H 'x-filename: chan-dung.jpg' \
  --data-binary @chan-dung.jpg $D/api/admin/media | jq '.item.id')

# 5. Gan anh cho thanh vien 'tuan' — gui lai nguyen section team kem images
curl -s -b $JAR $D/api/admin/content/team \
  | jq --argjson m "$MID" '{vi, en, rev, images: {tuan: $m}}' > team.json
curl -s -b $JAR -H "$O" -H "x-csrf-token: $CSRF" -X PUT \
  -H 'content-type: application/json' --data-binary @team.json \
  $D/api/admin/content/team
# {"ok":true,"section":"team","rev":10,"warnings":[]}

# 6. Trang cong khai da thay doi
curl -s $D/api/content/vi | jq '.content.team.members[] | select(.id=="tuan") | .image'
# {"url":"/media/chan-dung.xxxxxxxx.jpg","width":…,"height":…}

# 7. Hoan tac lan gan anh bang lich su
HID=$(curl -s -b $JAR $D/api/admin/history/team | jq '.entries[0].id')
curl -s -b $JAR -H "$O" -H "x-csrf-token: $CSRF" -X POST $D/api/admin/history/$HID/restore
# {"ok":true,"rev":12,"warnings":[]}

# 8. Dang xuat
curl -s -b $JAR -H "$O" -X POST $D/api/auth/logout
```

---

## 12. Đăng ký (khóa học, thành viên FabLab, sự kiện)

Form đăng ký trên trang công khai gửi vào `POST /api/registrations`; dashboard đọc và
xử lý qua `/api/admin/registrations`. Có **ba loại**, phân biệt bằng `kind`:
`course` (phụ huynh đăng ký khóa học cho con), `member` (người từ 16 tuổi tự đăng ký
thành viên FabLab, từ API 12) và `event` (đăng ký một cuộc thi / workshop / hội thảo, từ
API 22). Đây là **dữ liệu cá nhân** (có trẻ em) — đọc mục
[Dữ liệu cá nhân](#dữ-liệu-cá-nhân) trước khi làm thêm gì với nó.

> **Không route nào ở đây đổi `rev` nội dung.** Đăng ký nằm ở bảng `registration`,
> không đụng `section` hay `content_counter` — nếu đụng, mỗi lượt đăng ký sẽ phá bộ đệm
> nội dung của mọi người đang xem trang.

### `POST /api/registrations`

Công khai, không cần đăng nhập, không có CSRF token (không có phiên để giả mạo). Chốt
gốc request vẫn áp: phải có `Origin` thuộc danh sách cho phép hoặc
`Sec-Fetch-Site: same-origin`, không thì `403`.

```json
{
  "course": "robotic-arm",
  "studentName": "Nguyễn Minh An",
  "studentGrade": "lớp 7",
  "school": "THCS Mẫu",
  "parentName": "Nguyễn Văn Bình",
  "phone": "0912 345 678",
  "email": "binh@example.com",
  "note": "Muốn học cuối tuần",
  "consent": true,
  "locale": "vi",
  "source": "course-modal",
  "website": "",
  "elapsed": 42000,
  "ref": "facebook.com",
  "width": 1440
}
```

| Trường | Luật |
|---|---|
| `course` | Id khóa học hoặc `""` (chưa chọn — cần tư vấn). Id không còn trên trang vẫn nhận, tên khóa để `null` |
| `studentName`, `parentName` | Bắt buộc, ≤ 120 ký tự |
| `studentGrade` ≤ 40 · `school` ≤ 160 · `email` ≤ 160 · `note` ≤ 1000 | Không bắt buộc; chuỗi rỗng = không có |
| `phone` | Bỏ khoảng trắng / `.` / `-` / `()`, đổi `+84`/`84` thành `0`, rồi phải khớp `^0\d{9,10}$` |
| `consent` | Phải là `true` |
| `locale` | `vi` \| `en` — chọn bản chữ đồng ý được lưu làm bằng chứng |
| `source` | `course-modal` \| `final-cta` \| `nav` \| `nav-drawer` \| `seasonal-popup` *(từ API 13 — migration 017 dựng lại bảng để thêm giá trị này vào CHECK)* \| `events` *(từ API 18 — mọi nút thành viên trong section Hoạt động: thẻ Sự kiện, banner Cuộc thi, popup cuộc thi; migration 021 dựng lại bảng)* \| `chat` *(từ API 28 — nút đăng ký trong khung trợ lý ảo; migration 036 dựng lại bảng)* |
| `website` | **Ô bẫy bot** — người thật để trống |
| `elapsed` | Số ms từ lúc mở form tới lúc gửi |
| `ref`, `width` | Chỉ phục vụ thống kê; `ref` chỉ giữ tên host |
| `kind` | `course` (mặc định khi vắng — bundle cũ trong cache vẫn gửi được) \| `member` *(từ API 12)* \| `event` *(từ API 22)* |

**Thân của `kind: "member"`** *(từ API 12)* — không có `course` / `studentName` /
`studentGrade` / `school` / `parentName`; gửi kèm là `422 invalid`:

```json
{
  "kind": "member",
  "fullName": "Trần Thị Cúc",
  "birthYear": "2003",
  "phone": "0911 222 333",
  "email": "cuc@example.com",
  "role": "eiu-student",
  "organization": "EIU",
  "interests": ["3d-printing", "laser"],
  "note": "",
  "consent": true, "locale": "vi", "source": "nav", "website": "", "elapsed": 42000
}
```

| Trường | Luật |
|---|---|
| `fullName` | Bắt buộc, ≤ 120 |
| `birthYear` | Bắt buộc, 4 chữ số, 1900 → năm nay (mã `birthYear`); chưa đủ **16 tuổi** tính theo năm → mã `age` |
| `phone` | Như trên |
| `email` | **Bắt buộc** (khác `course`) — mã `required` / `email` |
| `role` | `eiu-student` \| `eiu-staff` \| `student` \| `worker` \| `other` — sai là mã `role` |
| `organization` | Không bắt buộc, ≤ 160 |
| `interests` | Mảng, không trùng, mỗi phần tử thuộc `3d-printing` \| `laser` \| `cnc` \| `electronics` \| `robotics` \| `other` — sai là mã `interests` (đường dẫn gom về `interests`, không có chỉ số) |

Id của `role` / `interests` **cố định trong mã** (`MEMBER_ROLES` / `MEMBER_INTERESTS` ở
`server/schema/registration.js`); nhãn hiển thị nằm ở `register.memberRoles` /
`register.memberInterests` và sửa được từ dashboard.

Thành viên lưu vào cùng bảng `registration` với `kind = 'member'`: `student_name` = họ
tên, `school` = trường / đơn vị, `parent_name` / `course_id` = NULL, cộng `birth_year`,
`member_role`, `interests` (JSON). Câu đồng ý lưu làm bằng chứng lấy từ
`register.member.consent` + `register.member.privacy`. Sự kiện `register_submit` mang
`target = "member"`.

**Thân của `kind: "event"`** *(từ API 22)* — mở từ nút "Đăng ký cuộc thi / Workshop /
hội thảo" trên từng slide của section Hoạt động (nguồn `events`):

```json
{
  "kind": "event",
  "event": "drone-soccer",
  "fullName": "Nguyen Be Na",
  "birthYear": "2015",
  "parentName": "Nguyen Van Me",
  "phone": "0987654321",
  "email": "",
  "organization": "",
  "note": "",
  "consent": true, "locale": "vi", "source": "events", "website": "", "elapsed": 9000
}
```

| Trường | Luật |
|---|---|
| `event` | Bắt buộc — id trong `activities.items`. Không có trên trang, đã bật `registerClosed`, loại của nó không có nhãn trong `activities.registerCta`, hoặc *(từ API 30)* mục đã chuyển nút sang form tự tạo / link ngoài (`registerAction` có giá trị) → `422` `{"path":"event","code":"event"}` (máy chủ tra bản VI hiện hành, không tin client) |
| `fullName` | Bắt buộc, ≤ 120 — họ tên **người tham gia** |
| `birthYear` | Bắt buộc, 4 chữ số, 1900 → năm nay (mã `birthYear`). **Không chặn tuổi** |
| `parentName` | ≤ 120. **Bắt buộc khi người tham gia dưới 16 tuổi** (tính theo năm) — mã `required` ở đường dẫn `parentName` |
| `phone` | Như trên (dưới 16 tuổi: số của phụ huynh) |
| `email` | Không bắt buộc, ≤ 160 |
| `organization` | Không bắt buộc, ≤ 160 |

Lưu vào bảng `registration` với `kind = 'event'`: `event_id` + `event_title` (tên bản VI
chụp lúc gửi), `student_name` = họ tên người tham gia, `school` = đơn vị, `parent_name`
(chỉ khi dưới 16), `birth_year`. Câu đồng ý lấy từ `register.event.consent` + `privacy` —
**một câu** phủ cả người tự đăng ký lẫn phụ huynh đăng ký thay. Chống trùng thêm cả họ tên
(anh chị em cùng số điện thoại phụ huynh vẫn đăng ký được). `register_submit` mang
`target = "event"`. Phản hồi thật trên bản sao database:

```
POST {kind:"event", event:"stm32"}       (đang mở)             → 201 {"ok":true}
POST {kind:"event", event:"stm32"}       (sau khi đóng đăng ký) → 422 {"error":"su kien khong nhan dang ky","issues":[{"path":"event","code":"event"}]}
POST {kind:"event", event:"viet-anh"}    (loại hợp tác)         → 422 {"error":"su kien khong nhan dang ky","issues":[{"path":"event","code":"event"}]}
POST {kind:"event", birthYear:"2016"}    (thiếu phụ huynh)      → 422 {"error":"du lieu khong hop le","issues":[{"path":"parentName","code":"required"}]}
```

Bảng cần **migration 024** (dựng lại như 017 / 021): CHECK của `kind` thêm `event`, hai cột
`event_id` / `event_title`, luật phụ huynh đổi thành "khóa học phải có phụ huynh".

Máy chủ **tự tra** tên khóa và nguyên văn câu đồng ý kèm thông báo quyền riêng tư (đã
thay `{email}`) từ nội dung hiện hành — không nhận hai thứ đó từ client.

**Thành công — `201`:**

```
ratelimit: limit=20, remaining=19, reset=86400
ratelimit-policy: 20;w=86400

{"ok":true}
```

**Sai dữ liệu — `422`.** `code` là mã, không phải câu chữ: trang tự dịch bằng
`register.errors.<code>`. Mã có thể gặp: `required`, `tooLong`, `phone`, `email`,
`consent`, `course`, `age`, `birthYear`, `role`, `interests`, `event` *(từ API 22)* và
`invalid` (khoá thừa, sai kiểu).

```json
{"error":"du lieu khong hop le","issues":[{"path":"studentName","code":"required"},{"path":"phone","code":"phone"},{"path":"consent","code":"consent"}]}
```

| Mã khác | Thân | Khi nào |
|---|---|---|
| `403` | `{"error":"goc request khong hop le"}` | Không có `Origin` hợp lệ lẫn `Sec-Fetch-Site: same-origin` |
| `413` | `{"error":"entity.too.large"}` | Thân > 8 KB |
| `429` | `{"error":"gui qua nhieu lan","code":"rateLimited"}` | Quá **5 lượt / 10 phút** hoặc **20 lượt / ngày** từ một IP |
| `503` | `{"error":"tam ngung nhan dang ky","code":"paused"}` | Cả trang đã nhận `REG_DAILY_CAP` lượt trong ngày (mặc định 300) |

Header `RateLimit` chỉ phản ánh bộ giới hạn theo ngày: hai bộ giới hạn chồng nhau và bộ
sau ghi đè header của bộ trước.

**Những lượt `201` mà không lưu gì** — cố ý, để bot không học được là mình bị chặn:

| Trường hợp | Ghi chú |
|---|---|
| `website` khác rỗng | Ô bẫy bị điền |
| `elapsed` < 3000 | Nhanh hơn người thật. Form của trang tự chờ cho đủ trước khi gửi |
| User-Agent rỗng hoặc giống bot (`bot`, `curl`, `python`, `headless`…) | |
| Trùng `phone` + `kind` + `course` (sự kiện: + `event` + họ tên) trong 10 phút | Bấm đúp / gửi lại sau lỗi mạng — giữ một dòng |

Lượt lưu thật cũng ghi sự kiện thống kê `register_submit` trong cùng giao dịch (trừ khi
trình duyệt gửi `DNT: 1` hoặc `Sec-GPC: 1`).

### `GET /api/admin/registrations`

Danh sách có lọc, **phân trang ở máy chủ**, mới nhất trước.

| Tham số | Ý nghĩa |
|---|---|
| `status` | `new` \| `contacted` \| `enrolled` \| `cancelled` (với thành viên, `enrolled` hiển thị là "Đã kết nạp"; với sự kiện là "Đã xác nhận") |
| `kind` | `course` \| `member` *(từ API 12)* \| `event` *(từ API 22)* |
| `event` | Id hoạt động — chỉ đăng ký sự kiện của hoạt động đó *(từ API 22)* |
| `course` | Id khóa học; `-` = đăng ký **khóa học** chưa chọn khóa (không gồm thành viên) |
| `from`, `to` | `YYYY-MM-DD` theo **ngày Việt Nam** (UTC+7), gồm cả hai đầu |
| `q` | Tìm trong tên học viên, tên phụ huynh, điện thoại, email, trường. Gõ `0912 345` vẫn khớp số liền |
| `page` | Từ 1 |
| `pageSize` | 10–100, mặc định 25 |

```json
{
  "items": [{
    "id": 1,
    "createdAt": "2026-09-18T04:47:50.335Z",
    "updatedAt": "2026-09-18T04:47:50.335Z",
    "status": "new",
    "statusAt": null,
    "kind": "course",
    "courseId": "robotic-arm",
    "courseTitle": "Cánh tay Robot",
    "locale": "vi",
    "studentName": "Nguyễn Minh An",
    "studentGrade": "lớp 7",
    "school": "THCS Mẫu",
    "parentName": "Nguyễn Văn Bình",
    "phone": "0912345678",
    "email": "binh@example.com",
    "note": "Muốn học cuối tuần",
    "adminNote": null,
    "birthYear": null,
    "memberRole": null,
    "interests": [],
    "source": "course-modal",
    "referrerHost": "facebook.com",
    "consentAt": "2026-09-18T04:47:50.335Z",
    "consentText": "Tôi đồng ý để EIU FabLab xử lý các thông tin trên nhằm liên hệ tư vấn khóa học.\n\nThông tin chỉ dùng để tư vấn và xếp lớp, do EIU FabLab (Đại học Quốc tế Miền Đông) quản lý và lưu tối đa 12 tháng. Bạn có thể rút lại đồng ý hoặc yêu cầu xoá dữ liệu qua fablab@eiu.edu.vn (Nghị định 13/2023/NĐ-CP).",
    "courseOnPage": true,
    "memberRoleLabel": null,
    "interestLabels": []
  }],
  "total": 1,
  "page": 1,
  "pageSize": 25,
  "counts": {
    "byStatus": {"new":1,"contacted":0,"enrolled":0,"cancelled":0,"all":1},
    "byCourse": [{"courseId":"robotic-arm","title":"Cánh tay Robot","total":1,"new":1}],
    "byKind": {"course":1,"member":0,"event":0}
  }
}
```

| Trường | Ý nghĩa |
|---|---|
| `courseTitle` | Tên khóa **hiện tại** trên trang; khóa đã bị xoá thì là tên chụp lúc gửi |
| `courseOnPage` | `false` = khóa không còn trên trang; `null` = không chọn khóa |
| `counts.byStatus` | Số theo trạng thái với **mọi bộ lọc trừ `status`** — để tab nào cũng hiện số thật |
| `counts.byCourse` | Số theo khóa trên **toàn bộ đăng ký khóa học** (không gồm thành viên), không theo bộ lọc. `new` = chưa xử lý |
| `counts.byKind` | Số theo loại trên toàn bộ đăng ký *(từ API 12)* |
| `kind`, `birthYear`, `memberRole`, `interests` | *(từ API 12)* Ba trường sau chỉ có giá trị với `kind: "member"`; `interests` luôn là mảng |
| `memberRoleLabel`, `interestLabels` | Nhãn tiếng Việt hiện tại của đối tượng / lĩnh vực; id lạ thì trả chính id |
| `eventId`, `eventTitle`, `eventOnPage` | *(từ API 22)* Chỉ có giá trị với `kind: "event"`. `eventTitle` là tên **hiện tại** trên trang, hoạt động đã bị xoá thì là tên chụp lúc gửi; `eventOnPage: false` = hoạt động không còn trên trang |

### `GET /api/admin/registrations/export`

Cùng tham số lọc như danh sách (bỏ `page`/`pageSize`), trả **CSV** để mở bằng Excel.

```
content-type: text/csv; charset=utf-8
content-disposition: attachment; filename="dang-ky-20260918.csv"

Mã,Thời gian gửi,Loại,Trạng thái,Khóa học,Mã khóa,Sự kiện,Mã sự kiện,Họ tên,Năm sinh / lớp,Trường / đơn vị,Phụ huynh,Đối tượng,Lĩnh vực quan tâm,Điện thoại,Email,Ghi chú,Ghi chú quản trị,Nguồn,Ngôn ngữ,Đồng ý lúc
1,2026-09-18 11:47,Khóa học,Đã liên hệ,Cánh tay Robot,robotic-arm,,,Nguyễn Minh An,lớp 7,THCS Mẫu,Nguyễn Văn Bình,,,="0912345678",binh@example.com,Muốn học cuối tuần,"Đã gọi, hẹn học thử thứ 7",Popup khóa học,vi,2026-09-18 11:47
3,2026-10-27 16:25,Thành viên FabLab,Mới,,,,,Trần Thị Cúc,2003,EIU,,Sinh viên EIU,In 3D; Cắt khắc laser,="0911222333",cuc@example.com,,,Thanh menu,vi,2026-10-27 16:25
4,2026-11-05 10:54,Sự kiện,Mới,,,EIU Drone Soccer Championship 2026,drone-soccer,Nguyen Be Na,2015,,Nguyen Van Me,,,="0987654321",,,,Section Hoạt động,vi,2026-11-05 10:54
```

- Cột "Năm sinh / lớp" là năm sinh với thành viên và người tham gia sự kiện, năm sinh hoặc lớp với học viên.
- Bắt đầu bằng **BOM UTF-8** (`EF BB BF`) — thiếu nó Excel đọc tiếng Việt thành ký tự rác.
- Giờ là giờ Việt Nam. Xuống dòng CRLF, trích dẫn theo RFC 4180.
- Số điện thoại bọc `="…"` để Excel không cắt số 0 đầu. An toàn vì máy chủ đã chuẩn hoá
  nó thành toàn chữ số.
- Ô do người ngoài gõ mà bắt đầu bằng `= + - @` được thêm `'` phía trước — chống chèn
  công thức Excel.
- Mỗi lượt xuất ghi một dòng log `[registration] xuat CSV N dong`.

### `GET /api/admin/registrations/:id`

```json
{"item":{"id":1,"createdAt":"2026-09-18T04:47:50.335Z", …cùng hình dạng một phần tử của danh sách…}}
```

`404 {"error":"khong tim thay dang ky","id":"1"}` nếu không có.

### `PATCH /api/admin/registrations/:id`

```json
{"status":"contacted","adminNote":"Đã gọi, hẹn học thử thứ 7"}
```

Cả hai trường đều không bắt buộc. `adminNote` ≤ 2000 ký tự; `null` hoặc `""` là xoá ghi
chú. Đổi `status` thì `statusAt` được đặt lại. Trả về `{"item":{…}}` bản sau khi sửa.
Trạng thái lạ:

```json
{"error":"du lieu khong hop le","issues":[{"path":"status","message":"Tùy chọn không hợp lệ: mong đợi một trong các giá trị \"new\"|\"contacted\"|\"enrolled\"|\"cancelled\""}]}
```

### `DELETE /api/admin/registrations/:id`

**Xoá cứng** — phục vụ quyền yêu cầu xoá dữ liệu. Trả `{"ok":true}`, hoặc `404`. Sự
kiện thống kê không mang dữ liệu cá nhân và không nối được về dòng này, nên không cần
xoá theo.

### Dữ liệu cá nhân

| Điều | Chỗ lo |
|---|---|
| Thời hạn lưu | Đăng ký cũ hơn `REGISTRATION_RETENTION_DAYS` (mặc định 365) **tự bị xoá**, kiểm lúc khởi động và mỗi 6 giờ. Đổi số này thì sửa luôn câu `register.privacy` trong dashboard |
| Bằng chứng đồng ý | `consentAt` + `consentText` (nguyên văn người gửi đã thấy) |
| Nằm ngoài tầm với của nút Xoá | Bản sao lưu database, file CSV đã tải về, log truy cập của nginx |

---

## 13. Thống kê truy cập

Tự lưu trên máy chủ của trang: **không cookie, không lưu IP, không dịch vụ bên ngoài**.

Khách được nhận diện bằng `sha256(muối trong ngày | IP | User-Agent)` cắt 16 ký tự hex.
Muối ngẫu nhiên, đổi mỗi ngày, và muối cũ bị xoá — qua hôm sau thì không còn cách nào
nối mã băm về một IP. Hệ quả: **"khách" chỉ duy nhất trong một ngày**, và "lượt khách"
của một khoảng là tổng khách từng ngày.

### `POST /api/events`

Công khai; cùng chốt gốc request như form đăng ký. Trang gửi bằng
`navigator.sendBeacon(url, JSON.stringify(payload))` — **thân là chuỗi nên
`Content-Type: text/plain`**; đường lui `fetch(…, { keepalive: true })` cũng gửi
`text/plain`. Máy chủ nhận cả `text/plain` lẫn `application/json`, tối đa 2 KB.

```json
{"n":"pageview","l":"vi","w":1440,"r":"google.com"}
```

| Trường | Ý nghĩa |
|---|---|
| `n` | `pageview` \| `course_open` \| `cta_click` \| `register_open`. `register_submit` **chỉ máy chủ ghi được** |
| `t` | Đích, kiểm theo `n`: `course_open` → id khóa có thật; `cta_click` → `nav`, `nav-drawer`, `hero-primary`, `hero-secondary`, `final-primary`, `final-secondary`, `course-modal`, `seasonal-popup`, `events`, `competitions`, `competition-detail`, `competition-modal` *(ba id cuối từ API 19)*, `chat` *(từ API 28 — nút đăng ký trong khung trợ lý ảo)*, hoặc *(từ API 23)* id `<slot>-<id nút>` của một nút do admin tạo đang có trong nội dung; `register_open` → một `source` của form (`hero`, `popup` từ API 23; `chat` từ API 28) |
| `l` | Ngôn ngữ trang lúc gửi |
| `w` | Bề rộng khung nhìn: < 768 điện thoại, < 1024 máy tính bảng, còn lại máy tính |
| `r` | Chỉ với `pageview`: tên host trang giới thiệu, hoặc `utm:<nguồn>` |

Trả **`204` rỗng trong mọi trường hợp** trừ `403` (sai gốc) và `413` (> 2 KB). Bỏ im
lặng: dữ liệu sai, JSON hỏng, bot, `DNT: 1` / `Sec-GPC: 1`, quá 120 lượt/phút/IP, quá
50.000 sự kiện/ngày cho cả trang.

### `GET /api/admin/stats`

`?range=7d|30d|90d`, mặc định `30d`. Giá trị khác →
`400 {"error":"range phai la 7d, 30d hoac 90d","range":"1y"}`.

```json
{
  "range": "7d",
  "from": "2026-09-12",
  "to": "2026-09-18",
  "days": [
    {"day":"2026-09-12","views":0,"visitors":0,"registrations":0},
    …
    {"day":"2026-09-18","views":1,"visitors":1,"registrations":1}
  ],
  "totals": {"views":1,"visitors":1,"registrations":1,"courseOpens":1,"ctaClicks":1,"registerOpens":0,"conversion":1},
  "referrers": [{"host":"google.com","views":1}],
  "devices": [{"device":"desktop","visitors":1}],
  "languages": [{"lang":"vi","views":1}],
  "ctas": [{"cta":"nav","clicks":1}],
  "courses": [{"courseId":"robotic-arm","title":"Cánh tay Robot","opens":1,"openVisitors":1,"registrations":1,"conversion":1}],
  "retentionDays": 90
}
```

| Trường | Ý nghĩa |
|---|---|
| `days` | Đủ mọi ngày của khoảng (ngày Việt Nam), ngày trống là `0` |
| `visitors` | Lượt khách theo ngày |
| `registrations` | Đếm từ bảng `registration` — số thật admin phải xử lý, kể cả người bật chống theo dõi |
| `totals.conversion` | Cặp (ngày, khách) đã gửi đăng ký / cặp (ngày, khách) đã xem trang. `null` nếu chưa có lượt xem |
| `referrers[].host` | `null` = vào thẳng / không rõ nguồn |
| `courses[].conversion` | Khách mở popup khóa X rồi gửi đăng ký **đúng khóa X** trong cùng ngày / khách mở popup khóa X |
| `retentionDays` | Số ngày giữ sự kiện bản thô (`ANALYTICS_RETENTION_DAYS`) |

Sự kiện cũ hơn `retentionDays` được gộp vào bảng `stat_daily` (lượt xem, lượt khách,
đăng ký, mở popup theo khóa, bấm nút theo nút) rồi xoá bản thô. Route này hiện chỉ đọc
bản thô, nên khoảng dài nhất là 90 ngày.

Số liệu **thấp hơn thực tế**: người bật Do Not Track / Global Privacy Control không được
đếm, và trình chặn quảng cáo có thể chặn `sendBeacon`.

---

## 14. Form tự tạo và bài gửi

*(Từ API 23.)* Định nghĩa form ở section [`forms`](#forms-từ-api-23); nút `action: "form"` mở form.
Bảng `form_submission` tạo ở [025_actions_forms_popups.sql](../server/db/migrations/025_actions_forms_popups.sql).
Bài gửi tự xoá cùng hạn với đăng ký (`REGISTRATION_RETENTION_DAYS`, mặc định 365 ngày).

### `POST /api/forms/:id`

Công khai, cùng chốt với `POST /api/registrations`: kiểm `Origin`, **dùng chung** hai bộ giới
hạn theo IP (5 / 10 phút, 20 / ngày), bẫy bot (`website`, `elapsed` < 3000, user agent máy) trả
201 mà không lưu, trần mỗi ngày `REG_DAILY_CAP` đếm **cả hai bảng**. Thân tối đa 16 KB.

```json
{
  "answers": { "ho-ten": "Nguyen Van A", "dien-thoai": "0912 345 678", "chu-de": "khac", "quan-tam": ["robot"], "nhan-tin": false },
  "birthYear": "2000",
  "parentName": "",
  "consent": true,
  "locale": "vi",
  "source": "popup",
  "event": "ws26-fablab-intro",
  "website": "",
  "elapsed": 9120,
  "ref": "",
  "width": 1280
}
```

| Trường | Luật |
|---|---|
| `answers` | object theo id ô của form trong bản VI **hiện hành** — ô lạ → `invalid`. Chữ: ≤200 (đoạn văn ≤2000); `phone` chuẩn hoá về `0xxxxxxxxx`; `email`; `number`; `date` YYYY-MM-DD; `select` một id lựa chọn; `multiselect` mảng id không trùng; `checkbox` boolean (bắt buộc = phải `true`) |
| `birthYear` | bắt buộc, 4 chữ số, 1900 → năm nay. Form tắt `allowMinors`: dưới 16 tuổi → `age` |
| `parentName` | bắt buộc (≤120) khi form bật `allowMinors` và người gửi dưới 16 tuổi; trường hợp khác bị bỏ |
| `consent` | phải là `true` |
| `source` | `hero` \| `nav` \| `nav-drawer` \| `final-cta` \| `popup` \| `seasonal-popup` \| `events` *(từ API 30 — nút đăng ký của section Hoạt động)* \| `chat` *(từ API 30 — FabBot)*. Cột không có CHECK: thêm nguồn không phải dựng lại bảng |
| `event` | *(từ API 30)* tuỳ chọn — id hoạt động khi form mở từ nút đăng ký của hoạt động đó. Hoạt động (bản VI) phải còn trên trang, không `registerClosed`, có nhãn `registerCta`, và có `registerAction: "form"` với `formId` **đúng form này** — sai → `422` `{"path":"event","code":"event"}`. Lưu `event_id` + `event_title` (tên bản VI chụp lúc gửi; cột từ migration [039](../server/db/migrations/039_form_submission_event.sql)) |

Phản hồi: `201 {"ok":true}`. `422` với `issues: [{ path, code }]`, `path` là `answers.<id ô>`,
`birthYear`, `parentName`, `consent`, `form` hoặc `event` (phản hồi thật trên bản sao):

```json
{"error":"form khong nhan bai","issues":[{"path":"form","code":"form"}]}
{"error":"du lieu khong hop le","issues":[{"path":"answers.hack","code":"invalid"}]}
{"error":"su kien khong nhan dang ky","issues":[{"path":"event","code":"event"}]}
```

Máy chủ lưu câu trả lời kèm **nhãn và chữ đọc được bản tiếng Việt chụp lúc gửi** (lựa chọn lưu bằng
id; `text` là nhãn), cộng ô điện thoại / email đầu tiên để tìm kiếm. Gửi lại y hệt trong 10 phút →
201, không thêm dòng. `consent_text` = `consent` + `privacy` của form theo ngôn ngữ người gửi.

### `GET /api/admin/form-submissions`

Tham số: `form` (id), `status` (`new` \| `contacted` \| `done` \| `cancelled`), `from` / `to`
(YYYY-MM-DD, ngày Việt Nam), `q` (tìm trong câu trả lời, điện thoại, email, phụ huynh, tên hoạt động), `page`,
`pageSize` (10–100, mặc định 25).

```json
{
  "items": [{
    "id": 2, "createdAt": "2026-11-09T09:14:21.512Z", "formId": "tre-em", "formTitle": "Đăng ký tham quan",
    "formOnPage": true, "status": "new", "locale": "vi", "birthYear": 2015, "parentName": "Tran Thi C",
    "phone": "0987654321", "email": null, "source": "hero", "eventId": null, "eventTitle": null,
    "answers": [
      {"id":"ho-ten","label":"Họ và tên","type":"text","value":"Be B","text":"Be B"},
      {"id":"dien-thoai","label":"Số điện thoại","type":"phone","value":"0987654321","text":"0987654321"}
    ],
    "consentText": "Tôi đồng ý để EIU FabLab xử lý các thông tin trên nhằm liên hệ lại với tôi.\n\nThông tin chỉ dùng…"
  }],
  "total": 2, "page": 1, "pageSize": 25,
  "counts": {
    "byStatus": {"new":2,"contacted":0,"done":0,"cancelled":0,"all":2},
    "byForm": [{"formId":"gop-y","title":"Góp ý / Liên hệ","onPage":true,"total":1,"new":1}, …]
  }
}
```

`formOnPage: false` = form đã bị xoá khỏi section `forms` (`formTitle` là tên chụp lúc gửi).
`eventId` / `eventTitle` *(từ API 30)*: hoạt động mà người gửi bấm nút đăng ký — `null` khi form mở từ nút thường.

### `GET /api/admin/form-submissions/export`

CSV UTF-8 có BOM, cùng bộ lọc. Có `form` thì mỗi ô một cột (ô hiện tại theo thứ tự của form, rồi
ô chỉ còn trong bài cũ); không có thì gộp câu trả lời vào cột "Câu trả lời". Phản hồi thật:

```
Mã,Thời gian gửi,Form,Hoạt động,Trạng thái,Họ và tên,Số điện thoại,Email,Nội dung,Chủ đề,Quan tâm,Nhận bản tin,Năm sinh,Phụ huynh,Ghi chú quản trị,Nguồn,Ngôn ngữ,Đồng ý lúc
1,2026-11-09 16:13,Góp ý / Liên hệ,,Mới,Nguyen Van A,="0912345678",a@example.com,Xin chào FabLab,Khác,Robot,Không,2000,,,Popup tự tạo,vi,2026-11-09 16:13
```

### `GET /api/admin/form-submissions/:id`

`{ "item": { … } }` như một phần tử của danh sách. Không có → `404`.

### `PATCH /api/admin/form-submissions/:id`

Thân `{ "status"?: …, "adminNote"?: chuỗi ≤2000 | null }` → `{ "item": { … } }`. `statusAt` đổi khi
trạng thái đổi.

### `DELETE /api/admin/form-submissions/:id`

Xoá vĩnh viễn (người gửi yêu cầu xoá dữ liệu) → `{ "ok": true }`.

---

## 15. Trợ lý ảo FabBot

*(từ API 28)* Câu trả lời tính trên trình duyệt — máy chủ KHÔNG trả lời câu hỏi nào. Máy chủ chỉ
nhận nhật ký câu hỏi để admin thấy khách hỏi gì, câu nào FabBot chưa trả lời được. Bảng
`chat_log` (migration 037): không IP, không user agent, không cookie; `session` là id ngẫu nhiên
theo tab. Tự xoá sau `CHAT_LOG_RETENTION_DAYS` ngày (mặc định 90). Ghi nhật ký **không bao giờ**
đổi `rev` nội dung.

### `POST /api/chat/log`

Mount trước `express.json` chung, tự đọc thân dạng chuỗi (`text/plain` của `sendBeacon` hoặc
`application/json`), tối đa 2 KB. Kiểm `Origin` như `/api/events`.

```json
{"s":"0123456789abcdef","l":"vi","q":"khóa học drone","k":"course","i":"drone","a":true}
```

| Trường | Ý nghĩa |
|---|---|
| `s` | Id cuộc trò chuyện: 16 ký tự hex (sessionStorage của tab) |
| `l` | `vi` \| `en` — ngôn ngữ trang lúc hỏi |
| `q` | Câu hỏi, ≤ 300 ký tự sau khi gộp khoảng trắng |
| `k`, `i` | Loại + id thứ FabBot đã khớp (`course` / `drone`, `faq` / `<id>`, `list` / `events`…), hoặc `null` |
| `a` | `false` khi FabBot rơi về câu "chưa hiểu" |

Luôn trả `204`, kể cả khi bỏ qua: thân hỏng, DNT / GPC (`DNT: 1`, `Sec-GPC: 1`), user agent là
bot, quá 30 lần/phút/IP, hay quá `CHAT_LOG_DAILY_CAP` câu/ngày (mặc định 5000). `Origin` lạ →
`403`; thân > 2 KB → `413`. Số điện thoại (≥ 8 chữ số) và email trong câu hỏi bị **che thành
`[***]` ở cả client lẫn máy chủ** trước khi ghi:

```
gửi:  "q":"curl test 0987 654 321"
lưu:  question = "curl test [***]", folded = "curl test"
```

`folded` = chữ thường, bỏ dấu, bỏ dấu câu và phần đã che — dùng để gom "câu hỏi hay gặp".

### `GET /api/admin/chat-logs`

Lọc: `answered` (`0` \| `1`), `from` / `to` (`YYYY-MM-DD`, giờ VN), `q` (tìm trên `folded`, gõ có
dấu hay không đều ra), `page`, `pageSize` (10–100, mặc định 25). `session` chỉ trả 6 ký tự đầu.
Phản hồi thật (`?answered=0&pageSize=10`):

```json
{"items":[{"id":17,"createdAt":"2026-12-15T04:05:28.722Z","day":"2026-12-15","session":"012345","locale":"vi","question":"curl test [***]","folded":"curl test","matchedKind":null,"matchedId":null,"answered":false},{"id":5,"createdAt":"2026-12-15T04:02:51.915Z","day":"2026-12-15","session":"1d15a4","locale":"vi","question":"asdfgh","folded":"asdfgh","matchedKind":null,"matchedId":null,"answered":false}],"total":2,"page":1,"pageSize":10}
```

### `GET /api/admin/chat-logs/summary`

`?days=N` (1–90, mặc định 30). `top` / `unanswered`: 20 nhóm `folded` nhiều nhất, kèm câu mẫu
mới nhất (`question`, `locale`) để đọc có dấu. Phản hồi thật (rút gọn):

```json
{"days":30,"since":"2026-11-16","total":17,"answered":15,"sessions":12,
 "top":[{"folded":"upcoming events","count":4,"lastAt":"2026-12-15T04:03:43.524Z","question":"upcoming events","locale":"en"}, …],
 "unanswered":[{"folded":"curl test","count":1,"lastAt":"2026-12-15T04:05:28.722Z","question":"curl test [***]","locale":"vi"}, …]}
```

### `GET /api/admin/chat-logs/export`

CSV UTF-8 có BOM, cùng bộ lọc với danh sách; ô bắt đầu bằng `= + - @` được chặn công thức. Phản
hồi thật (`?answered=0`):

```
Mã,Thời gian,Cuộc trò chuyện,Ngôn ngữ,Câu hỏi,Trả lời được,Khớp loại,Khớp mục
17,2026-12-15 11:05,012345,vi,curl test [***],Không,,
5,2026-12-15 11:02,1d15a4,vi,asdfgh,Không,,
```

### `DELETE /api/admin/chat-logs`

Xoá TOÀN BỘ nhật ký → `{ "deleted": <số dòng> }`. Cần CSRF (thiếu → `403`).

### `DELETE /api/admin/chat-logs/:id`

Xoá một câu → `{ "deleted": 1 }`; không có → `404`.

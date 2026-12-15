/**
 * Lắp ráp ứng dụng Express.
 *
 * Tách khỏi `index.js` để script và về sau là test có thể dựng app lên mà KHÔNG
 * mở cổng. `index.js` là file duy nhất gọi `listen`.
 */
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { config, paths } from './config.js'
import { adminContentRouter } from './routes/content.admin.js'
import { authRouter } from './routes/auth.js'
import { chatRouter } from './routes/chat.admin.js'
import { contentRouter } from './routes/content.public.js'
import { courseDetailsRouter } from './routes/courseDetails.admin.js'
import { formsRouter } from './routes/forms.admin.js'
import { mediaRouter } from './routes/media.admin.js'
import { metaRouter } from './routes/meta.admin.js'
import { publicWriteRouter } from './routes/public.write.js'
import { registrationsRouter } from './routes/registrations.admin.js'
import { statsRouter } from './routes/stats.admin.js'

export function createApp() {
  const app = express()

  // Sau nginx, `X-Forwarded-For` mới là IP thật. Bắt buộc phải bật, kẻo bộ giới
  // hạn số lần đăng nhập ở GĐ 3 nhìn mọi request thành 127.0.0.1: một lần sai mật
  // khẩu là khoá cả thế giới, mà bộ giới hạn thì trông vẫn như đang chạy đúng.
  app.set('trust proxy', 1)
  app.disable('x-powered-by')

  app.use(
    helmet({
      // `style-src-attr 'unsafe-inline'` là BẮT BUỘC: component đặt style inline
      // (mặt nạ mờ mép ở Team, biến thời lượng của dải chạy). Mọi thứ khác giữ
      // chặt được vì font và icon đều là tài nguyên của chính trang.
      contentSecurityPolicy: {
        directives: {
          'default-src': ["'self'"],
          'img-src': ["'self'", 'data:'],
          'style-src': ["'self'", "'unsafe-inline'"],
          'style-src-attr': ["'unsafe-inline'"],
          'script-src': ["'self'"],
          'connect-src': ["'self'"],
          'font-src': ["'self'"],
          'object-src': ["'none'"],
          'frame-ancestors': ["'none'"],
        },
      },
      // Ảnh phải nhúng được từ trang; mặc định của helmet chặn cross-origin.
      crossOriginResourcePolicy: { policy: 'same-site' },
    }),
  )

  app.use(cookieParser())
  // Form đăng ký và sự kiện thống kê: route ghi công khai, tự đọc thân với giới hạn
  // nhỏ của riêng chúng — nên phải đứng TRƯỚC bộ đọc JSON 2 MB bên dưới.
  app.use('/api', publicWriteRouter)
  // 2 MB dư sức: section lớn nhất (`courses`) chưa tới 40 KB.
  app.use(express.json({ limit: '2mb' }))

  // Ảnh: tên file mang băm nội dung nên đổi ảnh là đổi URL — cache vĩnh viễn được.
  const mediaOptions = { immutable: true, maxAge: '1y', fallthrough: true }
  app.use('/media', express.static(paths.media, mediaOptions))
  // Rơi về ảnh đã đóng gói trong dist: nhờ đó `dist/` mang đi đâu cũng tự đủ.
  app.use('/media', express.static(join(config.distDir, 'media'), mediaOptions))
  // Không có dòng này thì ảnh không tồn tại rơi xuống fallback SPA ở cuối file và
  // nhận về `index.html` với mã 200: trình duyệt hiện ảnh vỡ, còn máy chủ báo thành
  // công — và một ảnh vừa xoá khỏi thư viện trông như vẫn còn.
  app.use('/media', (_req, res) => {
    res.status(404).end()
  })

  // Phản hồi quản trị và phiên đăng nhập không bao giờ được nằm trong cache nào: vừa có
  // dữ liệu cá nhân, vừa phải luôn là bản vừa ghi (dashboard đọc lại ngay sau khi lưu).
  app.use(['/api/admin', '/api/auth'], (_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })

  app.use('/api', contentRouter)
  app.use('/api/auth', authRouter)
  app.use('/api/admin', adminContentRouter)
  app.use('/api/admin', metaRouter)
  app.use('/api/admin', mediaRouter)
  app.use('/api/admin', courseDetailsRouter)
  app.use('/api/admin', registrationsRouter)
  app.use('/api/admin', formsRouter)
  app.use('/api/admin', statsRouter)
  app.use('/api/admin', chatRouter)

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'khong co route nay' })
  })

  // Ở production máy chủ phục vụ luôn trang tĩnh. Ở chế độ phát triển thì Vite lo
  // việc đó và chuyển tiếp `/api` sang đây, nên không đụng tới.
  if (existsSync(config.distDir)) {
    // `/admin` phải trỏ đúng entry thứ hai. Không có dòng này thì nó rơi vào
    // fallback bên dưới và trả về trang công khai — im lặng và rất khó hiểu.
    app.get('/admin', (_req, res) => {
      res.sendFile(join(config.distDir, 'admin.html'))
    })

    // JS/CSS do Vite sinh ra mang băm nội dung trong tên → cache vĩnh viễn được, như ảnh.
    // File không tồn tại phải là 404: rơi xuống fallback SPA thì trình duyệt còn giữ HTML
    // của bản cũ sẽ nhận `index.html` thay cho một chunk đã bị xoá → lỗi MIME khó hiểu.
    app.use('/assets', express.static(join(config.distDir, 'assets'), mediaOptions))
    app.use('/assets', (_req, res) => {
      res.status(404).end()
    })
    app.use(express.static(config.distDir))
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(join(config.distDir, 'index.html'))
    })
  }

  app.use((error, _req, res, _next) => {
    // Lỗi của bộ đọc thân (thân quá lớn 413, JSON hỏng 400) là lỗi của request,
    // không phải của máy chủ — trả đúng mã thay vì gộp thành 500.
    const status = error.status ?? error.statusCode
    if (Number.isInteger(status) && status >= 400 && status < 500) {
      res.status(status).json({ error: error.type ?? 'request khong hop le' })
      return
    }
    console.error(error)
    res.status(500).json({ error: 'loi may chu' })
  })

  return app
}

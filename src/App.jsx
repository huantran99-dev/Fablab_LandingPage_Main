import { Suspense, lazy, useEffect } from 'react'
import { ActionProvider } from './components/actions/ActionProvider'
import { Activities } from './components/Activities'
import { BackToTop } from './components/BackToTop'
import { ChatBot } from './components/chatbot/ChatBot'
import { SocialFloat } from './components/SocialFloat'
import { ContentSyncBar } from './components/ContentSyncBar'
import { Courses } from './components/Courses'
import { CustomPopup } from './components/CustomPopup'
import { Facilities } from './components/Facilities'
import { FinalCTA } from './components/FinalCTA'
import { Footer } from './components/Footer'
import { FormDialog } from './components/forms/FormDialog'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Partners } from './components/Partners'
import { Pillars } from './components/Pillars'
import { Projects } from './components/Projects'
import { RegisterDialog } from './components/register/RegisterDialog'
import { RegisterProvider } from './components/register/RegisterProvider'
import { SeasonalPopup } from './components/SeasonalPopup'
import { SeasonTheme } from './components/SeasonTheme'
import { StatsBar } from './components/StatsBar'
import { Team } from './components/Team'
import { Testimonials } from './components/Testimonials'
import { useT } from './i18n/context'
import { LanguageProvider } from './i18n/LanguageProvider'
import { PAGE_SECTIONS, RHYTHM, isHidden } from './lib/pageSections'
import { useActiveSeason } from './lib/season'
import { trackPageview } from './lib/track'

// Hạt rơi chỉ nạp khi sự kiện đang chạy bật nó — ngày thường không tải byte nào.
const SeasonFall = lazy(() => import('./components/SeasonFall'))

function SeasonEffects() {
  const season = useActiveSeason()
  if (!season?.motif || !season.fall) return null
  return (
    <Suspense fallback={null}>
      <SeasonFall season={season} />
    </Suspense>
  )
}

/** Khoá section → component. Thứ tự trên trang là thứ tự của `PAGE_SECTIONS`. */
const COMPONENTS = {
  hero: Hero,
  stats: StatsBar,
  facilities: Facilities,
  projects: Projects,
  pillars: Pillars,
  courses: Courses,
  activities: Activities,
  team: Team,
  partners: Partners,
  testimonials: Testimonials,
  finalCta: FinalCTA,
}

/**
 * Các khối của trang, bỏ khối admin đã tắt (`hidden: true`).
 *
 * Khối đi nhịp (`RHYTHM`) nhận `side` theo thứ tự trong số khối ĐANG HIỆN: khối nhịp thứ 0
 * trượt tiêu đề từ trái, thứ 1 từ phải… Nhờ vậy tắt một khối ở giữa không làm hai khối liền
 * nhau trượt cùng chiều, và không ai phải lật tay chiều của các khối phía sau. Không tắt khối
 * nào thì ra đúng chiều cũ: Thiết bị trái, Dự án phải, Về chúng tôi trái… Cảm nhận phải.
 */
function PageSections() {
  const t = useT()
  let beat = 0
  return PAGE_SECTIONS.filter((key) => !isHidden(t, key)).map((key) => {
    const Component = COMPONENTS[key]
    if (!RHYTHM.has(key)) return <Component key={key} />
    const side = beat++ % 2 === 0 ? 'left' : 'right'
    return <Component key={key} side={side} />
  })
}

export default function App() {
  useEffect(() => {
    trackPageview()
  }, [])

  return (
    <LanguageProvider>
      <RegisterProvider>
        {/* Nút do admin tạo: mở popup / form tự tạo, hoặc form đăng ký (cần RegisterProvider). */}
        <ActionProvider>
          {/* Bảng màu của sự kiện mùa đang chạy — ghi biến CSS lên <html>, không vẽ gì. */}
          <SeasonTheme />
          <ContentSyncBar />
          <Navbar />
          <main>
            <PageSections />
          </main>
          <Footer />
          {/* Hạt rơi + nút tắt của sự kiện mùa. Sau Footer: nút tắt là điểm dừng Tab CUỐI,
              không chen lên trước menu. */}
          <SeasonEffects />
          {/* Nút Facebook / Zalo nổi ở góc phải, ngay trên nút về đầu trang. */}
          <SocialFloat />
          {/* Nút về đầu trang (góc dưới-phải) — đối xứng với nút tắt hạt rơi ở góc dưới-trái. */}
          <BackToTop />
          {/* Trợ lý ảo FabBot: nút mở đứng trên cột Facebook / Zalo. Khung chat mở được form đăng
              ký (và popup khóa học / khu vực qua sự kiện trên window) nên đứng TRƯỚC các dialog
              dưới đây — xem ghi chú đầu ChatBot.jsx. */}
          <ChatBot />
          {/* Thứ tự bốn dialog dưới đây có chủ đích: dialog nào có nút mở dialog khác phải đứng
              TRƯỚC dialog được mở (đóng-rồi-mở trong cùng một lượt, effect chạy theo thứ tự cây —
              xem ghi chú đầu RegisterDialog.jsx). Popup sự kiện mùa và popup tự tạo mở được form
              tự tạo lẫn form đăng ký; popup sự kiện mùa còn mở được popup tự tạo. */}
          <SeasonalPopup />
          <CustomPopup />
          <FormDialog />
          {/* PHẢI đứng sau mọi thứ có thể mở nó. */}
          <RegisterDialog />
        </ActionProvider>
      </RegisterProvider>
    </LanguageProvider>
  )
}

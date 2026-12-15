import { useCallback, useEffect, useRef, useState } from 'react'

import { useHashRoute } from './hooks/useHashRoute'
import { useTheme } from './hooks/useTheme'
import { AppLayout } from './layout/AppLayout'
import { PageHeader } from './layout/PageHeader'
import { api, onUnauthorized, setCsrfToken } from './lib/api'
import { AccountPage } from './pages/AccountPage'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { MediaPage } from './pages/MediaPage'
import { ChatLogsPage } from './pages/ChatLogsPage'
import { FormSubmissionsPage } from './pages/FormSubmissionsPage'
import { RegistrationsPage } from './pages/RegistrationsPage'
import { SectionPage } from './pages/SectionPage'
import { StatsPage } from './pages/StatsPage'
import { SECTION_BY_KEY } from './sections/descriptors'
import { Alert } from './ui/Alert'
import { LinkButton } from './ui/Button'
import { Card } from './ui/Card'
import { useToast } from './ui/toastContext'

/**
 * Vỏ dashboard: phiên đăng nhập, định tuyến hash, và chốt "còn thay đổi chưa lưu".
 *
 * Cờ chưa lưu nằm trong REF chứ không phải state: nó chỉ được hỏi lúc sắp rời trang
 * (đổi hash, đóng tab), không bao giờ cần vẽ lại cả vỏ chỉ vì người dùng gõ một chữ.
 */
/**
 * Phiên bản API dashboard này cần — khớp `API_VERSION` trong
 * server/routes/content.public.js. Vite tự nạp mã dashboard mới, còn `npm run server`
 * thì KHÔNG: quên khởi động lại là dashboard mới nói chuyện với máy chủ cũ, và mọi
 * lỗi (không tải được ảnh, không lưu được) trông như lỗi của dashboard.
 */
const EXPECTED_API = 29

/** Nạp lại số liệu nền (badge đăng ký mới) theo chu kỳ khi tab đang hiện. */
const META_POLL_MS = 120_000

export default function App() {
  const toast = useToast()
  const [theme, toggleTheme] = useTheme()
  const [session, setSession] = useState({ status: 'checking', username: null })
  const [meta, setMeta] = useState(null)
  const [metaVersion, setMetaVersion] = useState(0)

  const dirtyRef = useRef(false)
  const [route] = useHashRoute(() => dirtyRef.current)
  const [serverApi, setServerApi] = useState(EXPECTED_API)

  useEffect(() => {
    let cancelled = false
    api
      .session()
      .then((result) => {
        if (cancelled) return
        setCsrfToken(result.csrfToken)
        setSession({ status: result.authenticated ? 'in' : 'out', username: result.username ?? null })
      })
      .catch(() => {
        if (!cancelled) setSession({ status: 'out', username: null })
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    onUnauthorized(() => {
      dirtyRef.current = false
      setSession({ status: 'out', username: null })
      toast({ tone: 'warning', title: 'Phiên đăng nhập đã hết', message: 'Đăng nhập lại để tiếp tục. Thay đổi chưa lưu không được giữ.' })
    })
    return () => onUnauthorized(null)
  }, [toast])

  useEffect(() => {
    if (session.status !== 'in') return undefined
    let cancelled = false
    api
      .health()
      .then((result) => {
        // Máy chủ bản đầu không trả `api` -> coi là 1.
        if (!cancelled) setServerApi(result?.api ?? 1)
      })
      .catch(() => {})
    api
      .meta()
      .then((result) => {
        if (!cancelled) setMeta(result)
      })
      .catch(() => {
        // Tổng quan tự hiện "đang tải"; lỗi phiên đã có onUnauthorized lo.
      })
    return () => {
      cancelled = true
    }
  }, [session.status, metaVersion])

  // Badge "đăng ký mới" phải tự lên khi có người gửi form trong lúc admin đang mở
  // dashboard: nạp lại khi quay lại tab, và định kỳ khi tab đang hiện.
  useEffect(() => {
    if (session.status !== 'in') return undefined
    const bump = () => {
      if (document.visibilityState === 'visible') setMetaVersion((version) => version + 1)
    }
    const timer = setInterval(bump, META_POLL_MS)
    document.addEventListener('visibilitychange', bump)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', bump)
    }
  }, [session.status])

  useEffect(() => {
    const warn = (event) => {
      if (!dirtyRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const setDirty = useCallback((value) => {
    dirtyRef.current = value
  }, [])
  const refreshMeta = useCallback(() => setMetaVersion((version) => version + 1), [])

  const signOut = useCallback(() => {
    dirtyRef.current = false
    setMeta(null)
    setSession({ status: 'out', username: null })
  }, [])

  const logout = () => {
    if (dirtyRef.current && !window.confirm('Có thay đổi chưa lưu. Vẫn đăng xuất?')) return
    api
      .logout()
      .catch(() => {})
      .finally(signOut)
  }

  if (session.status === 'checking') {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p className="text-sm text-gray-500">Đang kiểm tra phiên đăng nhập…</p>
      </div>
    )
  }

  if (session.status === 'out') {
    return (
      <LoginPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onSignedIn={(result) => {
          window.location.hash = window.location.hash || '#/'
          setSession({ status: 'in', username: result.username })
        }}
      />
    )
  }

  let page
  if (route.name === 'dashboard') {
    page = <DashboardPage meta={meta} username={session.username} />
  } else if (route.name === 'sections' && SECTION_BY_KEY[route.param]) {
    page = (
      <SectionPage
        key={route.param}
        descriptor={SECTION_BY_KEY[route.param]}
        meta={meta}
        onDirtyChange={setDirty}
        onSaved={refreshMeta}
      />
    )
  } else if (route.name === 'registrations') {
    page = <RegistrationsPage openId={route.param} onChanged={refreshMeta} />
  } else if (route.name === 'forms-inbox') {
    page = <FormSubmissionsPage openId={route.param} onChanged={refreshMeta} />
  } else if (route.name === 'chat-logs') {
    page = <ChatLogsPage />
  } else if (route.name === 'stats') {
    page = <StatsPage ctaLabels={meta?.ctaLabels} />
  } else if (route.name === 'media') {
    page = <MediaPage onChanged={refreshMeta} />
  } else if (route.name === 'account') {
    page = <AccountPage username={session.username} onPasswordChanged={signOut} />
  } else {
    page = (
      <>
        <PageHeader title="Không tìm thấy trang" />
        <Card>
          <p className="text-sm text-gray-500">Đường dẫn này không ứng với màn hình nào của dashboard.</p>
          <LinkButton href="#/" className="mt-4" icon="grid">
            Về Tổng quan
          </LinkButton>
        </Card>
      </>
    )
  }

  // Section đang tắt trên trang công khai → nhãn "Ẩn" ở thanh bên. Meta tự nạp lại sau mỗi lượt Lưu.
  const hiddenSections = new Set((meta?.sections ?? []).filter((section) => section.hidden).map((section) => section.key))

  return (
    <AppLayout
      route={route}
      username={session.username}
      theme={theme}
      onToggleTheme={toggleTheme}
      onLogout={logout}
      newRegistrations={meta?.registrations?.new ?? 0}
      newSubmissions={meta?.formSubmissions?.new ?? 0}
      hiddenSections={hiddenSections}
    >
      {serverApi < EXPECTED_API && (
        <div className="mb-6">
          <Alert tone="error" title="Máy chủ đang chạy bản cũ">
            Dashboard đã được cập nhật nhưng tiến trình <code>npm run server</code> vẫn là bản trước đó, nên tải ảnh và lưu sẽ không chạy. Vào cửa sổ
            terminal đang chạy máy chủ, bấm <kbd>Ctrl</kbd>+<kbd>C</kbd>, chạy lại <code>npm run server</code>, rồi tải lại trang này.
          </Alert>
        </div>
      )}
      {page}
    </AppLayout>
  )
}

import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import './styles/index.css'
import { ContentProvider } from './content/ContentProvider'
import { Layout } from './components/layout/Layout'
import { currentTheme } from './lib/theme'
import { installMediaGuard } from './lib/mediaGuard'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

document.documentElement.dataset.theme = currentTheme()
installMediaGuard()

// After a new deploy, an open tab can ask for page files that no longer exist. Reload once to get the new ones.
window.addEventListener('vite:preloadError', () => {
  try {
    if (sessionStorage.getItem('tkl-reload')) return
    sessionStorage.setItem('tkl-reload', '1')
  } catch {
    /* private mode */
  }
  window.location.reload()
})
window.setTimeout(() => {
  try {
    sessionStorage.removeItem('tkl-reload')
  } catch {
    /* ignore */
  }
}, 15000)

// Every page is its own URL (shareable, back/forward works). Pages load on demand to keep the first load small.
const About = lazy(() => import('./pages/About'))
const WhatWeDo = lazy(() => import('./pages/WhatWeDo'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Process = lazy(() => import('./pages/Process'))
const Contact = lazy(() => import('./pages/Contact'))
const Admin = lazy(() => import('./admin/AdminApp'))
const Privacy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacy })))
const Terms = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Terms })))

const S = ({ children }: { children: React.ReactNode }) => <Suspense fallback={<div className="min-h-screen-safe" />}>{children}</Suspense>

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <S><About /></S> },
      { path: 'what-we-do', element: <S><WhatWeDo /></S> },
      { path: 'gallery', element: <S><Gallery /></S> },
      // Old Industries pages now live on in the Gallery (the server also answers these with a permanent redirect)
      { path: 'industries', element: <Navigate to="/gallery" replace /> },
      { path: 'industries/*', element: <Navigate to="/gallery" replace /> },
      { path: 'process', element: <S><Process /></S> },
      { path: 'contact', element: <S><Contact /></S> },
      { path: 'privacy', element: <S><Privacy /></S> },
      { path: 'terms', element: <S><Terms /></S> },
      { path: '*', element: <NotFound /> },
    ],
  },
  // The editing suite (password protected by the API). Not linked anywhere on the public site.
  { path: '/admin/*', element: <S><Admin /></S> },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ContentProvider>
      <RouterProvider router={router} />
    </ContentProvider>
  </StrictMode>,
)

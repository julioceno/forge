import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { AppShell } from './app-shell'
import { HomeScreen } from '../features/home/home-screen'
import { Splash } from './splash'

const HomePreview = lazy(() => import('../design-system/home-preview'))
const Catalog = lazy(() => import('../design-system/catalog'))

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<HomeScreen />} />
        </Route>
        <Route path="/design-system/inicio" element={<Suspense><HomePreview /></Suspense>} />
        <Route path="/design-system" element={<Suspense><Catalog /></Suspense>} />
        <Route path="*" element={<Splash />} />
      </Routes>
    </BrowserRouter>
  )
}

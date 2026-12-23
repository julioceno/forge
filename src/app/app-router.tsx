import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Splash } from './splash'

const Catalog = lazy(() => import('../design-system/catalog'))

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/design-system" element={<Suspense><Catalog /></Suspense>} />
        <Route path="*" element={<Splash />} />
      </Routes>
    </BrowserRouter>
  )
}

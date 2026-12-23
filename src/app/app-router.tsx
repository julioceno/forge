import { lazy, Suspense } from 'react'
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router'
import { ExerciseDetailsScreen } from '../features/exercises/exercise-details-screen'
import { ExerciseFormScreen } from '../features/exercises/exercise-form-screen'
import { ExerciseLibraryLayout } from '../features/exercises/exercise-library-layout'
import { ExerciseLibraryScreen } from '../features/exercises/exercise-library-screen'
import { HomeScreen } from '../features/home/home-screen'
import { AppShell } from './app-shell'
import { Splash } from './splash'

const HomePreview = lazy(() => import('../design-system/home-preview'))
const Catalog = lazy(() => import('../design-system/catalog'))

const router = createBrowserRouter(createRoutesFromElements(
  <>
    <Route path="/" element={<Splash />} />
    <Route path="/app" element={<AppShell />}>
      <Route index element={<HomeScreen />} />
      <Route path="exercicios" element={<ExerciseLibraryLayout />}>
        <Route index element={<ExerciseLibraryScreen />} />
        <Route path="novo" element={<ExerciseFormScreen />} />
        <Route path=":exerciseId" element={<ExerciseDetailsScreen />} />
      </Route>
    </Route>
    <Route path="/design-system/inicio" element={<Suspense><HomePreview /></Suspense>} />
    <Route path="/design-system" element={<Suspense><Catalog /></Suspense>} />
    <Route path="*" element={<Splash />} />
  </>,
))

export function AppRouter() {
  return <RouterProvider router={router} />
}

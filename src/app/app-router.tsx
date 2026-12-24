import { lazy, Suspense } from 'react'
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router'
import { ExerciseDetailsScreen } from '../features/exercises/exercise-details-screen/exercise-details-screen'
import { ExerciseFormScreen } from '../features/exercises/exercise-form-screen/exercise-form-screen'
import { ExerciseLibraryLayout } from '../features/exercises/exercise-library-layout/exercise-library-layout'
import { ExerciseLibraryScreen } from '../features/exercises/exercise-library-screen/exercise-library-screen'
import { EditRoutineScreen } from '../features/routines/edit-routine-screen/edit-routine-screen'
import { RoutineDetailsScreen } from '../features/routines/routine-details-screen/routine-details-screen'
import { RoutineEditorScreen } from '../features/routines/routine-editor-screen/routine-editor-screen'
import { RoutineLibraryLayout } from '../features/routines/routine-library-layout/routine-library-layout'
import { RoutineLibraryScreen } from '../features/routines/routine-library-screen/routine-library-screen'
import { SessionScreen } from '../features/workouts/session-screen/session-screen'
import { WorkoutEvolution } from '../features/workouts/workout-evolution/workout-evolution'
import { WorkoutHistory } from '../features/workouts/workout-history/workout-history'
import { WorkoutHistoryDetails } from '../features/workouts/workout-history-details/workout-history-details'
import { WorkoutRecordEditor } from '../features/workouts/workout-record-editor/workout-record-editor'
import { WorkoutHome } from '../features/workouts/workout-home/workout-home'
import { WorkoutProvider } from '../features/workouts/workout-provider/workout-provider'
import { AppShell } from './app-shell'
import { Splash } from './splash'

const HomePreview = lazy(() => import('../design-system/home-preview'))
const Catalog = lazy(() => import('../design-system/catalog'))

const router = createBrowserRouter(createRoutesFromElements(
  <>
    <Route path="/" element={<Splash />} />
    <Route path="/app" element={<WorkoutProvider><AppShell /></WorkoutProvider>}>
      <Route index element={<WorkoutHome />} />
      <Route path="treino/:workoutExerciseId?" element={<SessionScreen />} />
      <Route path="evolucao" element={<WorkoutEvolution />} />
      <Route path="historico" element={<WorkoutHistory />} />
      <Route path="historico/novo" element={<WorkoutRecordEditor />} />
      <Route path="historico/:id" element={<WorkoutHistoryDetails />} />
      <Route path="historico/:id/editar" element={<WorkoutRecordEditor />} />
      <Route path="exercicios" element={<ExerciseLibraryLayout />}>
        <Route index element={<ExerciseLibraryScreen />} />
        <Route path="novo" element={<ExerciseFormScreen />} />
        <Route path=":exerciseId" element={<ExerciseDetailsScreen />} />
      </Route>
      <Route path="fichas" element={<RoutineLibraryLayout />}>
        <Route index element={<RoutineLibraryScreen />} />
        <Route path="nova" element={<RoutineEditorScreen />} />
        <Route path=":routineId" element={<RoutineDetailsScreen />} />
        <Route path=":routineId/editar" element={<EditRoutineScreen />} />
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

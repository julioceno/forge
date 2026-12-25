import { lazy, Suspense } from 'react'
import { createBrowserRouter, createRoutesFromElements, Navigate, Route, RouterProvider } from 'react-router'
import { RouterProvider as DomRouterProvider } from 'react-router/dom'
import { EditExerciseScreen } from '../features/exercises/edit-exercise-screen/edit-exercise-screen'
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
import { EvolutionHome } from '../features/evolution/evolution-home/evolution-home'
import { ExerciseEvolution } from '../features/evolution/exercise-evolution/exercise-evolution'
import { Consistency } from '../features/evolution/consistency/consistency'
import { MuscleDistribution } from '../features/evolution/muscle-distribution/muscle-distribution'
import { PersonalRecords } from '../features/evolution/personal-records/personal-records'
import { BodyWeightScreen } from '../features/evolution/body-weight/body-weight'
import { WorkoutHistory } from '../features/workouts/workout-history/workout-history'
import { WorkoutHistoryDetails } from '../features/workouts/workout-history-details/workout-history-details'
import { WorkoutRecordEditor } from '../features/workouts/workout-record-editor/workout-record-editor'
import { WorkoutHome } from '../features/workouts/workout-home/workout-home'
import { AppEntry } from './app-entry'
import { isAppleTouchDevice, respectNativeHistoryMotion } from './native-history-motion'
import { SettingsScreen } from '../features/settings/settings-screen'
import { BackupScreen } from '../features/settings/backup/backup-screen'

const LandingPage = lazy(() => import('../features/landing/landing-page'))
const HomePreview = lazy(() => import('../design-system/home-preview'))
const Catalog = lazy(() => import('../design-system/catalog'))

const router = createBrowserRouter(createRoutesFromElements(
  <>
    <Route path="/" element={<Suspense><LandingPage /></Suspense>} />
    <Route path="/app" id="app-entry" element={<AppEntry />}>
      <Route index element={<WorkoutHome />} />
      <Route path="ajustes" element={<SettingsScreen />} />
      <Route path="ajustes/backup" element={<BackupScreen />} />
      <Route path="treino/:workoutExerciseId?" element={<SessionScreen />} />
      <Route path="evolucao" element={<EvolutionHome />} />
      <Route path="evolucao/exercicio/:exerciseId" element={<ExerciseEvolution />} />
      <Route path="evolucao/constancia" element={<Consistency />} />
      <Route path="evolucao/distribuicao" element={<MuscleDistribution />} />
      <Route path="evolucao/recordes" element={<PersonalRecords />} />
      <Route path="evolucao/peso" element={<BodyWeightScreen />} />
      <Route path="historico" element={<WorkoutHistory />} />
      <Route path="historico/novo" element={<WorkoutRecordEditor />} />
      <Route path="historico/:id" element={<WorkoutHistoryDetails />} />
      <Route path="historico/:id/editar" element={<WorkoutRecordEditor />} />
      <Route path="exercicios" element={<ExerciseLibraryLayout />}>
        <Route index element={<ExerciseLibraryScreen />} />
        <Route path="novo" element={<ExerciseFormScreen />} />
        <Route path=":exerciseId" element={<ExerciseDetailsScreen />} />
        <Route path=":exerciseId/editar" element={<EditExerciseScreen />} />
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
    <Route path="*" element={<Navigate to="/" replace />} />
  </>,
))

export const startsInApp = router.state.matches.some(({ route }) => route.id === 'app-entry')

respectNativeHistoryMotion(router)
const Provider = isAppleTouchDevice() ? DomRouterProvider : RouterProvider

export function AppRouter() {
  return <Provider router={router} />
}

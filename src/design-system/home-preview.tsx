import { AppShell } from '../app/app-shell'
import { HomeScreen } from '../features/home/home-screen/home-screen'

export default function HomePreview() {
  return (
    <AppShell>
      <HomeScreen preview
        workout={{ name: 'Upper A', durationMinutes: 55, exerciseCount: 7 }}
        progress={{ monthlyWorkouts: 12, streakDays: 4, monthlyChange: '+20%' }} />
    </AppShell>
  )
}

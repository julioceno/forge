import { useState } from 'react'
import type { ActivityDay } from '../../../../components/forge/analytics/activity-days'

export function useActivityDemo() {
  const [period, setPeriod] = useState('90')
  const [day, setDay] = useState<ActivityDay>()
  function changePeriod(value: string) {
    setPeriod(value)
    setDay(undefined)
  }
  return { period, day, changePeriod, openWorkouts: setDay }
}

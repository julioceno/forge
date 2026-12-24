import { useState } from 'react'

export function useAnalyticsChartDemo() {
  const [period, setPeriod] = useState('30')
  const [point, setPoint] = useState('2')
  return { period, setPeriod, point, setPoint }
}

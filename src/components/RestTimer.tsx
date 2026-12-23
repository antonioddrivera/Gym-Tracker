import { useEffect, useState } from 'react'
import { formatElapsed } from '../utils'

// counts up from when the last set was logged; shows nothing until the first set
export default function RestTimer({ startTime }: { startTime: number | null }) {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (!startTime) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [startTime])

  if (!startTime) return null

  // shows 00:00 until the first tick after a new set, since now may be older than startTime

  return (
    <p style={{
      margin: 0,
      fontSize: '13px',
      color: 'var(--color-text-secondary)',
      fontVariantNumeric: 'tabular-nums'
    }}>
      Rest {formatElapsed(Math.max(0, now - startTime))}
    </p>
  )
}

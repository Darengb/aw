'use client'

import { useEffect, useState } from 'react'
import { isJobOpen } from '@/utils/state-content-shared'

// Re-counts open postings in the browser so a posting past its closing date
// drops out without waiting for the next deploy.
export default function OpenJobsCount({ closingDates, initialCount }: { closingDates: (string | null)[]; initialCount: number }) {
  const [count, setCount] = useState(initialCount)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCount(closingDates.filter((d) => isJobOpen(d)).length)
  }, [closingDates])
  return <>{count === 0 ? 'New postings soon' : `${count} open ${count === 1 ? 'job' : 'jobs'}`}</>
}

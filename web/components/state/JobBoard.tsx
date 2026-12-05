'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, Building2, MapPin, CalendarClock, Banknote } from 'lucide-react'
import RichText from './RichText'
import { EmptyState } from './PageIntro'
import { isJobOpen, formatDate, type StateJob } from '@/utils/state-content-shared'
import { SIGNUP_FORM_URL } from '@/app/api/chat/types'

// The page is built ahead of time, so expired postings are filtered again in
// the browser. A posting disappears the day after its closing date.
export default function JobBoard({ jobs }: { jobs: StateJob[] }) {
  const [now, setNow] = useState<Date | null>(null)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setNow(new Date()), [])
  const open = jobs.filter((j) => isJobOpen(j.closingDate, now ?? undefined))

  if (open.length === 0) {
    return <EmptyState>There are no open postings right now. New jobs are added often, so check back soon.</EmptyState>
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="m-0 text-sm text-gray-600">{open.length} open {open.length === 1 ? 'job' : 'jobs'}</p>
      {open.map((j) => {
        const apply = j.applyUrl || SIGNUP_FORM_URL
        const isExternal = /^https?:/i.test(apply)
        return (
          <article key={j.slug} id={j.slug} className="scroll-mt-40 bg-white border border-gray-200 rounded p-7 md:p-9">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex-1">
                {j.employmentType && <div className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.15em] text-aw-red mb-3">{j.employmentType}</div>}
                <h2 className="font-display text-3xl font-normal leading-snug text-black mb-4">{j.title}</h2>
                <ul className="m-0 p-0 list-none flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-gray-700">
                  <li className="flex items-center gap-2"><Building2 className="w-4 h-4 text-gray-400" aria-hidden />{j.employer}</li>
                  {j.location && <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" aria-hidden />{j.location}</li>}
                  {j.pay && <li className="flex items-center gap-2"><Banknote className="w-4 h-4 text-gray-400" aria-hidden />{j.pay}</li>}
                  {j.closingDate && <li className="flex items-center gap-2"><CalendarClock className="w-4 h-4 text-gray-400" aria-hidden />Apply by {formatDate(j.closingDate)}</li>}
                </ul>
                {j.summary && <p className="mt-5 mb-0 text-gray-700 leading-relaxed max-w-3xl">{j.summary}</p>}
              </div>
              <a
                href={apply}
                {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="btn-primary inline-flex shrink-0 items-center gap-2 self-start"
              >
                <span>Apply</span>
                <ArrowUpRight size={18} aria-hidden />
                {isExternal && <span className="sr-only">(opens in a new tab)</span>}
              </a>
            </div>
            {j.details ? (
              <details className="group mt-6 border-t border-gray-200 pt-5">
                <summary className="cursor-pointer font-semibold text-aw-blue">Full description</summary>
                <RichText content={j.details} className="mt-4 text-gray-700" />
              </details>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}

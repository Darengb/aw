import { MapPin, Clock } from 'lucide-react'
import { getStateSection, getStateEvents } from '@/utils/state-content'
import PageIntro, { EmptyState } from '@/components/state/PageIntro'
import { parseEventContent } from '@/utils/content-shared'
import { stateMetadata } from '../state-meta'

type Props = { params: Promise<{ state: string }> }
export const generateMetadata = ({ params }: Props) => stateMetadata(params, 'Events and announcements')

export default async function EventsPage({ params }: Props) {
  const { state } = await params
  const section = (await getStateSection(state))!
  const events = getStateEvents(state).sort((a, b) => b.date.localeCompare(a.date))

  return (
    <>
      <PageIntro label={`${section.name} events`} title="Events and announcements">
        Hiring events, workshops and news from our {section.name} team.
      </PageIntro>
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="max-w-container mx-auto px-8">
          {events.length === 0 && <EmptyState>No events are posted right now. Check back soon.</EmptyState>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((e, i) => {
              const { intro, bullets } = parseEventContent(e.content)
              const accent = i % 2 ? 'text-aw-blue' : 'text-aw-red'
              return (
                <article key={e.slug} className="bg-white border border-gray-200 rounded overflow-hidden flex flex-col">
                  <div className="bg-gray-50 p-6 text-center border-b border-gray-200">
                    {e.featured && <div className="inline-block px-2 py-0.5 bg-aw-red text-white text-[0.6rem] font-mono font-semibold uppercase tracking-wider rounded mb-2">Featured</div>}
                    <div className={`font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.15em] ${accent}`}>{e.month}</div>
                    <div className="font-display text-5xl leading-none text-black my-1">{e.day}</div>
                    <div className="font-mono text-xs text-gray-500">{e.year}</div>
                  </div>
                  <div className="p-7 flex-1">
                    {e.type && <div className="font-mono text-[0.625rem] font-semibold uppercase tracking-[0.15em] text-gray-500 mb-3">{e.type}</div>}
                    <h2 className="font-display text-2xl font-normal leading-snug text-black mb-3">{e.title}</h2>
                    {e.description && <p className="text-[0.9375rem] text-gray-600 leading-relaxed">{e.description}</p>}
                    {intro && intro !== e.description && <p className="text-[0.9375rem] text-gray-600 leading-relaxed">{intro}</p>}
                    {bullets.length > 0 && (
                      <ul className="text-[0.9375rem] text-gray-600 leading-relaxed pl-5 list-disc">
                        {bullets.map((b, j) => <li key={j}>{b}</li>)}
                      </ul>
                    )}
                    <div className="flex flex-col gap-2 pt-5 mt-5 border-t border-gray-200 text-[0.8125rem] text-gray-600">
                      {e.location && <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" aria-hidden />{e.location}</span>}
                      {e.time && <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-gray-400" aria-hidden />{e.time}</span>}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}

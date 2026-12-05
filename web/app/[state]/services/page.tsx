import { iconMap } from '@/lib/icons'
import { getStateSection, getStateServices } from '@/utils/state-content'
import RichText from '@/components/state/RichText'
import PageIntro, { EmptyState } from '@/components/state/PageIntro'
import type { StateService } from '@/utils/state-content-shared'
import { stateMetadata } from '../state-meta'

type Props = { params: Promise<{ state: string }> }
export const generateMetadata = ({ params }: Props) => stateMetadata(params, 'Services and trainings')

function ServiceCard({ s }: { s: StateService }) {
  const Icon = iconMap[s.icon] ?? iconMap['handshake']
  return (
    <article id={s.slug} className="scroll-mt-40 bg-white border border-gray-200 rounded p-8">
      <Icon className="w-7 h-7 text-aw-blue mb-5" aria-hidden />
      <h3 className="font-display text-2xl font-normal leading-snug text-black mb-3">{s.title}</h3>
      <p className="text-gray-700 leading-relaxed mb-0">{s.summary}</p>
      {s.schedule && <p className="mt-4 mb-0 text-sm font-semibold text-gray-900">Schedule: <span className="font-normal text-gray-600">{s.schedule}</span></p>}
      {s.detailsText && <RichText content={s.details} className="mt-4 text-gray-600" />}
    </article>
  )
}

export default async function ServicesPage({ params }: Props) {
  const { state } = await params
  const section = (await getStateSection(state))!
  const all = await getStateServices(state)
  const groups = [
    { title: 'Services', items: all.filter((s) => s.kind !== 'training') },
    { title: 'Trainings', items: all.filter((s) => s.kind === 'training') },
  ].filter((g) => g.items.length > 0)

  return (
    <>
      <PageIntro label={`${section.name} services`} title="Services and trainings">
        What {section.legalName || `America Works ${section.name}`} offers, and how to get started.
      </PageIntro>
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="max-w-container mx-auto px-8 flex flex-col gap-16">
          {groups.length === 0 && <EmptyState>Services will be listed here soon.</EmptyState>}
          {groups.map((g) => (
            <div key={g.title}>
              {groups.length > 1 && <h2 className="font-display text-3xl font-normal text-black mb-8">{g.title}</h2>}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {g.items.map((s) => <ServiceCard key={s.slug} s={s} />)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

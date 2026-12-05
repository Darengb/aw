import { MapPin, Phone, Mail, Clock, Printer, Navigation } from 'lucide-react'
import { getStateSection, getStateOffices } from '@/utils/state-content'
import PageIntro, { EmptyState } from '@/components/state/PageIntro'
import { stateMetadata } from '../state-meta'

type Props = { params: Promise<{ state: string }> }
export const generateMetadata = ({ params }: Props) => stateMetadata(params, 'Offices')

export default async function OfficesPage({ params }: Props) {
  const { state } = await params
  const section = (await getStateSection(state))!
  const offices = getStateOffices(section.code)

  return (
    <>
      <PageIntro label={`${section.name} offices`} title="Our offices">
        Visit us in person. Our staff will welcome you and help you take the next step.
      </PageIntro>
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="max-w-container mx-auto px-8">
          {offices.length === 0 && <EmptyState>Office details are coming soon.</EmptyState>}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {offices.map((o) => {
              const full = `${o.address}, ${o.city}, ${o.stateCode} ${o.zip}`
              const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(full)}`
              return (
                <article key={o.slug} className="bg-white border border-gray-200 rounded overflow-hidden grid grid-cols-1 md:grid-cols-2">
                  <div className="h-56 md:h-full min-h-56 bg-gray-100">
                    {o.lat && o.lng ? (
                      <iframe
                        title={`Map of ${o.title}`}
                        src={`https://maps.google.com/maps?q=${o.lat},${o.lng}&z=15&output=embed`}
                        className="w-full h-full border-0"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    ) : null}
                  </div>
                  <div className="p-7">
                    <h2 className="font-display text-2xl font-normal leading-snug text-black mb-4">{o.title}</h2>
                    <ul className="m-0 p-0 list-none flex flex-col gap-3 text-[0.9375rem] text-gray-700">
                      <li className="flex items-start gap-2.5"><MapPin className="w-4 h-4 mt-1 text-gray-400 shrink-0" aria-hidden />{o.address}<br />{o.city}, {o.stateCode} {o.zip}</li>
                      {o.phone && <li className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-gray-400 shrink-0" aria-hidden /><a className="text-gray-800 no-underline hover:text-aw-blue" href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a></li>}
                      {o.fax && <li className="flex items-center gap-2.5"><Printer className="w-4 h-4 text-gray-400 shrink-0" aria-hidden /><span><span className="sr-only">Fax: </span>{o.fax} (fax)</span></li>}
                      {o.email && <li className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-gray-400 shrink-0" aria-hidden /><a className="text-gray-800 no-underline hover:text-aw-blue break-all" href={`mailto:${o.email}`}>{o.email}</a></li>}
                      {o.hours && <li className="flex items-start gap-2.5"><Clock className="w-4 h-4 mt-1 text-gray-400 shrink-0" aria-hidden /><span className="whitespace-pre-line">{o.hours}</span></li>}
                    </ul>
                    {o.notes && <p className="mt-4 mb-0 text-sm text-gray-600">{o.notes}</p>}
                    {o.details && <p className="mt-3 mb-0 text-sm text-gray-600 whitespace-pre-line">{o.details}</p>}
                    <a href={directions} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 font-semibold text-aw-blue no-underline hover:text-aw-blue-dark">
                      <Navigation className="w-4 h-4" aria-hidden /> Get directions
                    </a>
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

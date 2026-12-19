import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Megaphone, FileText, Briefcase, CalendarDays, MapPin, Phone, Clock } from 'lucide-react'
import { iconMap } from '@/lib/icons'
import {
  getStateSection, getStateFaqs, getStateServices, getStateJobs, getStateEvents, getStateOffices, getStateDocuments,
} from '@/utils/state-content'
import { isJobOpen } from '@/utils/state-content-shared'
import RichText from '@/components/state/RichText'
import MetricCard from '@/components/home/MetricCard'
import StateFaqList from '@/components/state/StateFaqList'
import OpenJobsCount from '@/components/state/OpenJobsCount'
import { stateMetadata } from './state-meta'

type Props = { params: Promise<{ state: string }> }

export const generateMetadata = ({ params }: Props) => stateMetadata(params)

const external = (url: string) => /^https?:/i.test(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {}

export default async function StateHome({ params }: Props) {
  const { state } = await params
  const section = (await getStateSection(state))!
  const [faqs, services, jobs, groups] = await Promise.all([
    getStateFaqs(state), getStateServices(state), getStateJobs(state), getStateDocuments(state),
  ])
  const offices = getStateOffices(section.code)
  const events = getStateEvents(state)
  const base = `/${section.slug}`
  const siteFaqs = faqs.filter((f) => f.showOnSite)
  const docCount = groups.reduce((n, g) => n + g.documents.length, 0)
  // With no designated main office, the contact band lists every office and
  // takes the phone and hours from the first (Wisconsin offices share them).
  const designatedOffice = offices.find((o) => o.slug === section.chatContactOffice)
  const mainOffice = designatedOffice ?? offices[0]
  // Build-time count; OpenJobsCount re-checks closing dates in the browser.
  const jobDates = jobs.map((j) => j.closingDate)

  const quickLinks = [
    { href: `${base}/documents`, icon: FileText, title: 'Forms and documents', text: docCount ? `${docCount} ${docCount === 1 ? 'form' : 'forms'} to download` : 'Forms to download', },
    { href: `${base}/jobs`, icon: Briefcase, title: 'Job openings', text: null },
    { href: `${base}/events`, icon: CalendarDays, title: 'Events and news', text: events.length ? `${events.length} posted` : 'Updates from our team' },
    { href: `${base}/offices`, icon: MapPin, title: 'Offices', text: offices.length === 1 ? `${offices[0].city}` : `${offices.length} locations` },
  ]

  return (
    <>
      {/* Hero */}
      {/* Pulled up under the fixed nav (80px) and the sub-nav (54px). */}
      <section data-nav-hero className="relative -mt-[134px] overflow-hidden bg-gray-950 text-white isolate">
        <img src={section.heroImage} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
        <div className="absolute inset-x-0 top-0 h-56 -z-10 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="max-w-container mx-auto px-8 pt-[calc(134px+3.5rem)] pb-16 md:pt-[calc(134px+5rem)] md:pb-24 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-12 lg:gap-20 items-end">
          <div>
            {section.announcement && (
              <a
                href={section.announcementUrl || undefined}
                className="mb-8 inline-flex max-w-2xl items-start gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm leading-snug text-white/90 no-underline backdrop-blur-md transition-colors hover:bg-white/15"
              >
                <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden />
                <span>{section.announcement}</span>
              </a>
            )}
            {section.heroEyebrow && (
              <div className="font-mono text-xs uppercase tracking-[0.15em] text-white/75 mb-6">// {section.heroEyebrow}</div>
            )}
            <h1 className="font-display text-[2.75rem] leading-[1.05] md:text-[4.5rem] font-normal tracking-[-0.02em] mb-8">
              {section.heroHeadline}
            </h1>
            {section.heroText && <p className="text-lg md:text-xl text-white/85 leading-relaxed max-w-2xl mb-10">{section.heroText}</p>}
            <div className="flex flex-wrap gap-4">
              {section.primaryCtaUrl && (
                <a href={section.primaryCtaUrl} {...external(section.primaryCtaUrl)} className="btn-primary inline-flex items-center gap-2">
                  <span>{section.primaryCtaLabel || 'Get started'}</span>
                  {/^https?:/i.test(section.primaryCtaUrl) ? <ArrowUpRight size={18} /> : <ArrowRight size={18} />}
                </a>
              )}
              <Link href={`${base}/offices`} className="btn-secondary text-white inline-flex items-center gap-2">
                <span>Visit an office</span>
              </Link>
            </div>
            {section.clientPortalUrl && (
              <p className="mt-6 mb-0 text-[0.9375rem] text-white/75">
                {section.clientPortalNote && <>{section.clientPortalNote} </>}
                <a href={section.clientPortalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-4 hover:text-white/85">
                  {section.clientPortalLabel || 'Client login'} <ArrowUpRight size={15} aria-hidden /><span className="sr-only">(opens in a new tab)</span>
                </a>
              </p>
            )}
          </div>
          {section.highlights.length > 0 && (
            <aside aria-label="At a glance" className="dashboard-grid grid grid-cols-2 gap-4">
              {section.highlights.map((h, i) => (
                <MetricCard key={i} value={h.value} label={h.label} />
              ))}
            </aside>
          )}
        </div>
      </section>

      {/* Quick links */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-container mx-auto px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map(({ href, icon: Icon, title, text }, i) => (
            <Link key={href} href={href} className={`group flex items-start gap-4 py-8 px-2 lg:px-6 no-underline text-black border-gray-200 ${i > 0 ? 'lg:border-l' : ''} ${i % 2 === 1 ? 'sm:border-l lg:border-l' : ''} border-t sm:border-t-0`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-aw-red/10 text-aw-red transition-colors group-hover:bg-aw-red group-hover:text-white">
                <Icon className="w-5 h-5" aria-hidden />
              </span>
              <span>
                <span className="flex items-center gap-1.5 font-semibold text-[1.0625rem]">
                  {title}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
                <span className="block text-sm text-gray-500 mt-1">
                  {text ?? <OpenJobsCount closingDates={jobDates} initialCount={jobs.filter((j) => isJobOpen(j.closingDate)).length} />}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* About */}
      {section.about ? (
        <section className="py-24 md:py-32 bg-gray-50">
          <div className="max-w-container mx-auto px-8 grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-12 lg:gap-24">
            <header>
              <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-aw-red mb-4">How we serve</div>
              <h2 className="font-display text-4xl md:text-5xl font-normal leading-tight tracking-tight text-black">
                {section.legalName || `America Works ${section.name}`}
              </h2>
            </header>
            <RichText content={section.about} className="state-prose--grid" />
          </div>
        </section>
      ) : null}

      {/* Services */}
      {services.length > 0 && (
        <section className="py-24 md:py-32 bg-white">
          <div className="max-w-container mx-auto px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div>
                <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-aw-blue mb-4">Services and trainings</div>
                <h2 className="font-display text-4xl md:text-5xl font-normal leading-tight tracking-tight text-black m-0">What we can help with</h2>
              </div>
              <Link href={`${base}/services`} className="inline-flex items-center gap-2 font-semibold text-aw-blue no-underline hover:text-aw-blue-dark">
                All services <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.slice(0, 6).map((s) => {
                const Icon = iconMap[s.icon] ?? iconMap['handshake']
                return (
                  <Link key={s.slug} href={`${base}/services#${s.slug}`} className="group bg-white border border-gray-200 rounded p-8 no-underline text-black transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
                    <Icon className="w-7 h-7 text-aw-blue mb-6" aria-hidden />
                    <h3 className="font-display text-2xl font-normal leading-snug mb-3">{s.title}</h3>
                    <p className="text-gray-600 leading-relaxed m-0">{s.summary}</p>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* FAQs */}
      {siteFaqs.length > 0 && (
        <section className="py-24 md:py-32 bg-gray-50">
          <div className="max-w-container mx-auto px-8 grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-12 lg:gap-24">
            <header>
              <div className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-aw-blue mb-4">Questions</div>
              <h2 className="font-display text-4xl md:text-5xl font-normal leading-tight tracking-tight text-black mb-6">Common questions</h2>
              <p className="text-gray-600 leading-relaxed">Can&rsquo;t find your answer? Use the chat button at the bottom of the page, or call our office.</p>
            </header>
            <StateFaqList faqs={siteFaqs} />
          </div>
        </section>
      )}

      {/* Contact band */}
      {mainOffice && (
        <section className="py-20 bg-black text-white">
          <div className="max-w-container mx-auto px-8 grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-10 items-center">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.15em] text-white/60 mb-4">// Visit or call</div>
              <h2 className="font-display text-4xl md:text-5xl font-normal leading-tight tracking-tight mb-4">We&rsquo;re here to help.</h2>
              {designatedOffice || offices.length === 1 ? (
                <p className="text-white/70 text-lg m-0">{mainOffice.address}, {mainOffice.city}, {mainOffice.stateCode} {mainOffice.zip}</p>
              ) : (
                <ul className="m-0 p-0 list-none flex flex-col gap-2 text-white/70 text-lg">
                  {offices.map((o) => (
                    <li key={o.slug}><span className="text-white">{o.title.replace(/ Office$/, '')}:</span> {o.address}, {o.city}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-col gap-4">
              <a href={`tel:${mainOffice.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-3 text-2xl font-semibold text-white no-underline hover:text-white/80">
                <Phone className="w-6 h-6 text-aw-red" aria-hidden /> {mainOffice.phone}
              </a>
              {mainOffice.hours && (
                <span className="inline-flex items-center gap-3 text-white/70"><Clock className="w-5 h-5" aria-hidden /> {mainOffice.hours}</span>
              )}
              <Link href={`${base}/offices`} className="btn-secondary text-white self-start mt-2"><span>All offices</span></Link>
            </div>
          </div>
        </section>
      )}
    </>
  )
}

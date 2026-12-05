import { notFound } from 'next/navigation'
import { getStateSection, getStateSections } from '@/utils/state-content'
import StateSubNav from '@/components/state/StateSubNav'
import AnnouncementBar from '@/components/state/AnnouncementBar'

// Only states with a record in content/states get a section; anything else 404s.
export const dynamicParams = false

export async function generateStaticParams() {
  return (await getStateSections()).map((s) => ({ state: s.slug }))
}

export default async function StateLayout({ children, params }: {
  children: React.ReactNode
  params: Promise<{ state: string }>
}) {
  const { state } = await params
  const section = await getStateSection(state)
  if (!section) notFound()

  return (
    <div className="state-section">
      <StateSubNav
        section={{ slug: section.slug, name: section.name, code: section.code, legalName: section.legalName }}
        applyUrl={section.primaryCtaUrl}
        applyLabel={section.primaryCtaLabel}
        portalUrl={section.clientPortalUrl}
        portalLabel={section.clientPortalLabel}
      />
      <AnnouncementBar text={section.announcement} url={section.announcementUrl} homePath={`/${section.slug}`} />
      {children}
    </div>
  )
}

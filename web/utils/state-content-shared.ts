// Types and pure helpers for state sections; safe for client components.

// Serialized Markdoc render tree (output of Markdoc.transform).
export type RichText = unknown

export interface StateSection {
  slug: string
  name: string
  code: string
  legalName: string
  heroEyebrow: string
  heroHeadline: string
  heroText: string
  heroImage: string
  primaryCtaLabel: string
  primaryCtaUrl: string
  clientPortalLabel: string
  clientPortalUrl: string
  clientPortalNote: string
  highlights: { value: string; label: string }[]
  announcement: string
  announcementUrl: string
  applyOnlineLabel: string
  applyOnlineUrl: string
  applyInstructions: string
  applyInstructionsRich: RichText
  chatContactOffice: string
  about: RichText
}

// The subset the browser needs to know which state section a page is in.
export interface StateSectionRef {
  slug: string
  name: string
  code: string
  legalName: string
}

export interface StateFaq {
  slug: string
  title: string
  question: string
  showOnSite: boolean
  order: number
  answer: RichText
  answerText: string
}

export interface StateDocument {
  slug: string
  title: string
  description: string
  order: number
  url: string
  fileType: string
}

export interface StateDocumentGroup {
  slug: string
  title: string
  description: string
  order: number
  documents: StateDocument[]
}

export interface StateJob {
  slug: string
  title: string
  employer: string
  location: string
  employmentType: string
  pay: string
  summary: string
  applyUrl: string | null
  postedDate: string | null
  closingDate: string | null
  details: RichText
}

export interface StateService {
  slug: string
  title: string
  kind: 'service' | 'training'
  icon: string
  summary: string
  schedule: string
  order: number
  details: RichText
  detailsText: string
}

// A posting stays up through its closing date (in US Central time, where the
// current state sections are) and disappears the day after.
export function isJobOpen(closingDate: string | null, now = new Date()): boolean {
  if (!closingDate) return true
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(now)
  return closingDate >= today
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  })
}

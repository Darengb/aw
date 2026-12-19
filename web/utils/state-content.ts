// Server-only readers for state sections. Content lives in web/content and is
// edited through Keystatic (/keystatic). Every collection is filtered by the
// state's slug, so adding a state needs only new content.
import 'server-only'
import { cache } from 'react'
import Markdoc, { type Node } from '@markdoc/markdoc'
import { createReader } from '@keystatic/core/reader'
import keystaticConfig from '../keystatic.config'
import { getEvents, getOffices } from './content'
import type {
  StateSection, StateFaq, StateDocumentGroup, StateJob, StateService,
} from './state-content-shared'

export type * from './state-content-shared'

const reader = createReader(process.cwd(), keystaticConfig)

// Markdoc AST -> serializable render tree; rendered by <MarkdocContent>.
function toTree(node: Node | undefined) {
  if (!node || !plainText(node)) return null
  const tree = Markdoc.transform(node)
  return JSON.parse(JSON.stringify(tree))
}

function plainText(node: Node | undefined): string {
  if (!node) return ''
  const parts: string[] = []
  for (const n of node.walk()) {
    if (n.type === 'text' && typeof n.attributes.content === 'string') parts.push(n.attributes.content)
    if (n.type === 'paragraph' || n.type === 'item' || n.type === 'heading') parts.push('\n')
  }
  return parts.join('').replace(/\n{2,}/g, '\n').trim()
}

const byOrder = <T extends { order: number; title: string }>(a: T, b: T) =>
  a.order - b.order || a.title.localeCompare(b.title)

export const getStateSections = cache(async (): Promise<StateSection[]> => {
  const entries = await reader.collections.states.all()
  return Promise.all(entries.map(async ({ slug, entry }) => {
    const about = await entry.about()
    return {
      slug,
      name: entry.name,
      code: entry.code.toUpperCase(),
      legalName: entry.legalName,
      heroEyebrow: entry.heroEyebrow,
      heroHeadline: entry.heroHeadline,
      heroText: entry.heroText,
      heroImage: entry.heroImage || '/images/photoshoot/DSC2753.jpg',
      primaryCtaLabel: entry.primaryCtaLabel,
      primaryCtaUrl: entry.primaryCtaUrl,
      clientPortalLabel: entry.clientPortalLabel,
      clientPortalUrl: entry.clientPortalUrl,
      clientPortalNote: entry.clientPortalNote,
      highlights: entry.highlights.map(h => ({ value: h.value, label: h.label })),
      announcement: entry.announcement,
      announcementUrl: entry.announcementUrl,
      applyOnlineLabel: entry.applyOnlineLabel,
      applyOnlineUrl: entry.applyOnlineUrl,
      applyInstructions: entry.applyInstructions,
      applyInstructionsRich: entry.applyInstructions ? toTree(Markdoc.parse(entry.applyInstructions)) : null,
      chatContactOffice: entry.chatContactOffice,
      about: toTree(about.node),
    }
  })).then(list => list.sort((a, b) => a.name.localeCompare(b.name)))
})

export async function getStateSection(slug: string) {
  return (await getStateSections()).find(s => s.slug === slug) ?? null
}

export const getStateFaqs = cache(async (stateSlug: string): Promise<StateFaq[]> => {
  const entries = await reader.collections.faqs.all()
  const list = await Promise.all(entries
    .filter(({ entry }) => entry.state === stateSlug)
    .map(async ({ slug, entry }) => {
      const answer = await entry.answer()
      return {
        slug,
        title: entry.question,
        question: entry.question,
        showOnSite: entry.showOnSite,
        order: entry.order ?? 100,
        answer: toTree(answer.node),
        answerText: plainText(answer.node),
      }
    }))
  return list.sort(byOrder)
})

export const getStateDocuments = cache(async (stateSlug: string): Promise<StateDocumentGroup[]> => {
  const [groups, docs] = await Promise.all([
    reader.collections.documentGroups.all(),
    reader.collections.documents.all(),
  ])
  const stateDocs = docs.filter(({ entry }) => entry.state === stateSlug)
  return groups
    .filter(({ entry }) => entry.state === stateSlug)
    .map(({ slug, entry }) => ({
      slug,
      title: entry.title,
      description: entry.description,
      order: entry.order ?? 100,
      documents: stateDocs
        .filter(d => d.entry.group === slug && d.entry.file)
        .map(d => ({
          slug: d.slug,
          title: d.entry.title,
          description: d.entry.description,
          order: d.entry.order ?? 100,
          url: d.entry.file as string,
          fileType: (d.entry.file as string).split('.').pop()?.toUpperCase() ?? 'FILE',
        }))
        .sort(byOrder),
    }))
    .filter(g => g.documents.length > 0)
    .sort(byOrder)
})

export const getStateJobs = cache(async (stateSlug: string): Promise<StateJob[]> => {
  const entries = await reader.collections.jobs.all()
  const list = await Promise.all(entries
    .filter(({ entry }) => entry.state === stateSlug)
    .map(async ({ slug, entry }) => {
      const details = await entry.details()
      return {
        slug,
        title: entry.title,
        employer: entry.employer,
        location: entry.location,
        employmentType: entry.employmentType,
        pay: entry.pay,
        summary: entry.summary,
        applyUrl: entry.applyUrl || null,
        postedDate: entry.postedDate,
        closingDate: entry.closingDate,
        details: toTree(details.node),
      }
    }))
  // Newest first. Expired postings are hidden on the page itself (see
  // isJobOpen) so they disappear without waiting for a redeploy.
  return list.sort((a, b) => (b.postedDate ?? '').localeCompare(a.postedDate ?? ''))
})

export const getStateServices = cache(async (stateSlug: string): Promise<StateService[]> => {
  const entries = await reader.collections.services.all()
  const list = await Promise.all(entries
    .filter(({ entry }) => entry.state === stateSlug)
    .map(async ({ slug, entry }) => {
      const details = await entry.details()
      return {
        slug,
        title: entry.title,
        kind: entry.kind,
        icon: entry.icon,
        summary: entry.summary,
        schedule: entry.schedule,
        order: entry.order ?? 100,
        details: toTree(details.node),
        detailsText: plainText(details.node),
      }
    }))
  return list.sort(byOrder)
})

export function getStateEvents(stateSlug: string) {
  return getEvents().filter(e => e.state === stateSlug)
}

export function getStateOffices(stateCode: string) {
  return getOffices().filter(o => o.stateCode?.toUpperCase() === stateCode.toUpperCase())
}

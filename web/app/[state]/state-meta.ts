import type { Metadata } from 'next'
import { getStateSection } from '@/utils/state-content'

export async function stateMetadata(params: Promise<{ state: string }>, page?: string, description?: string): Promise<Metadata> {
  const { state } = await params
  const section = await getStateSection(state)
  if (!section) return {}
  const org = section.legalName || `America Works ${section.name}`
  return {
    title: page ? `${page} | ${org}` : org,
    description: description ?? section.heroText,
  }
}

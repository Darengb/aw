import fs from 'fs'
import path from 'path'
import fm from 'front-matter'

// Re-export types and pure functions from client-safe module
export type { NewsArticle, EventItem, OfficeLocation } from './content-shared'
export { parseEventContent } from './content-shared'

const contentDir = path.join(process.cwd(), 'content')

// Keystatic writes YAML without quotes, so a ZIP can parse as a number and a
// date as a Date. Normalize front-matter values back to strings.
function str(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value)
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December']

// Load all news articles from markdown files
export function getNewsArticles() {
  const dir = path.join(contentDir, 'news')
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()

  return files.map(file => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf-8')
    const { attributes } = fm<Record<string, string>>(raw)
    const slug = file.replace('.md', '')
    return {
      title: attributes.title,
      source: attributes.source,
      excerpt: attributes.excerpt,
      url: attributes.url,
      linkText: attributes.linkText,
      slug,
    }
  })
}

// Load all offices from markdown files
export function getOffices({ includeDirectoryOnly = false } = {}) {
  const dir = path.join(contentDir, 'offices')
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()

  return files.flatMap(file => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf-8')
    const { attributes, body } = fm<Record<string, unknown>>(raw)
    if (attributes.directoryOnly === true && !includeDirectoryOnly) return []
    const slug = file.replace('.md', '')
    return [{
      title: str(attributes.title),
      address: str(attributes.address),
      city: str(attributes.city),
      state: str(attributes.state),
      stateCode: str(attributes.stateCode),
      zip: str(attributes.zip),
      phone: str(attributes.phone),
      fax: str(attributes.fax),
      email: str(attributes.email) || 'info@americaworks.com',
      hours: str(attributes.hours),
      notes: str(attributes.notes),
      lat: attributes.lat as number,
      lng: attributes.lng as number,
      // Directions, parking or bus routes (Markdown body)
      details: body.trim(),
      slug,
    }]
  })
}

// Load all events from markdown files (newest first, oldest at bottom)
export function getEvents() {
  const dir = path.join(contentDir, 'events')
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().reverse()

  return files.map(file => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf-8')
    const { attributes, body } = fm<Record<string, unknown>>(raw)
    const slug = file.replace('.md', '')
    const date = str(attributes.date)
    const [y, m, d] = date.split('-')
    return {
      title: str(attributes.title),
      type: str(attributes.type),
      category: str(attributes.category),
      featured: (attributes.featured as boolean) || false,
      date,
      // Older files store month/day/year; Keystatic entries only store date.
      month: str(attributes.month) || (m ? MONTHS[Number(m) - 1] : ''),
      day: str(attributes.day) || (d ? String(Number(d)) : ''),
      year: str(attributes.year) || y || '',
      time: str(attributes.time),
      location: str(attributes.location),
      description: str(attributes.description),
      // Slug of a state section (e.g. wisconsin); empty for national events.
      state: str(attributes.state),
      content: body.trim(),
      slug,
    }
  })
}

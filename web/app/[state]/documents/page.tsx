import { Download, FileText } from 'lucide-react'
import { getStateSection, getStateDocuments } from '@/utils/state-content'
import PageIntro, { EmptyState } from '@/components/state/PageIntro'
import { stateMetadata } from '../state-meta'

type Props = { params: Promise<{ state: string }> }
export const generateMetadata = ({ params }: Props) => stateMetadata(params, 'Forms and documents')

export default async function DocumentsPage({ params }: Props) {
  const { state } = await params
  const section = (await getStateSection(state))!
  const groups = await getStateDocuments(state)

  return (
    <>
      <PageIntro label={`${section.name} documents`} title="Forms and documents">
        Download the forms you need before your visit. Files open in a new tab, and you can print or save them.
      </PageIntro>
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="max-w-container mx-auto px-8">
          {groups.length === 0 && <EmptyState>Forms will be posted here soon. Call or visit our office if you need one now.</EmptyState>}
          {groups.length > 1 && (
            <nav aria-label="Document groups" className="mb-12 flex flex-wrap gap-2">
              {groups.map((g) => (
                <a key={g.slug} href={`#${g.slug}`} className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 no-underline hover:border-aw-blue hover:text-aw-blue">
                  {g.title}
                </a>
              ))}
            </nav>
          )}
          <div className="flex flex-col gap-14">
            {groups.map((g) => (
              <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-title`} className="scroll-mt-40">
                <h2 id={`${g.slug}-title`} className="font-display text-3xl font-normal text-black mb-2">{g.title}</h2>
                {g.description && <p className="text-gray-600 mb-6 max-w-3xl">{g.description}</p>}
                <ul className="m-0 p-0 list-none grid grid-cols-1 md:grid-cols-2 gap-4">
                  {g.documents.map((d) => (
                    <li key={d.slug}>
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noopener"
                        className="group flex h-full items-start gap-4 rounded border border-gray-200 bg-white p-5 no-underline text-black transition-all hover:border-aw-blue hover:shadow-[0_10px_24px_rgba(0,0,0,0.06)]"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-aw-blue/10 text-aw-blue">
                          <FileText className="w-5 h-5" aria-hidden />
                        </span>
                        <span className="flex-1">
                          <span className="block font-semibold text-[1.0625rem] leading-snug">{d.title}</span>
                          {d.description && <span className="block text-sm text-gray-600 mt-1">{d.description}</span>}
                          <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-aw-blue">
                            <Download className="w-3.5 h-3.5" aria-hidden /> {d.fileType}
                            <span className="sr-only">, opens in a new tab</span>
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

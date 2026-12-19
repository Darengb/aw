import { ArrowUpRight } from 'lucide-react'
import { getOffices } from '@/utils/content'
import { getStateSection } from '@/utils/state-content'
import JobseekersFormClient from '@/app/jobseekers-form/JobseekersFormClient'
import PageIntro from '@/components/state/PageIntro'
import RichText from '@/components/state/RichText'
import { stateMetadata } from '../state-meta'

type Props = { params: Promise<{ state: string }> }
export const generateMetadata = ({ params }: Props) =>
  stateMetadata(params, 'How to apply', 'How to apply online, and how to get help applying from our team at no cost.')

// The state's How to apply steps (CMS), then the jobseeker form from
// /jobseekers-form as a way to ask our team for help. Without steps, the form
// is the whole page.
export default async function StateApplyPage({ params }: Props) {
  const { state } = await params
  const section = (await getStateSection(state))!
  const offices = getOffices().map((o) => ({ title: o.title, state: o.state, zip: o.zip }))
  const form = { slug: section.slug, name: section.name, code: section.code }
  if (!section.applyInstructionsRich) return <JobseekersFormClient offices={offices} section={form} />

  return (
    <>
      <PageIntro label={`Apply in ${section.name}`} title="How to apply">
        {section.applyOnlineUrl && (
          <a href={section.applyOnlineUrl} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-2 not-prose">
            <span>{section.applyOnlineLabel || 'Apply online'}</span>
            <ArrowUpRight size={18} aria-hidden /><span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
      </PageIntro>
      <section className="py-12 md:py-16 bg-gray-50 border-b border-gray-200">
        <div className="max-w-container mx-auto px-8">
          <RichText content={section.applyInstructionsRich} className="max-w-3xl text-lg" />
        </div>
      </section>
      <div id="request-help" className="scroll-mt-[150px]">
        <JobseekersFormClient offices={offices} section={form} helpOnly />
      </div>
    </>
  )
}

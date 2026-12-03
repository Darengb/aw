import { getStateSection, getStateJobs } from '@/utils/state-content'
import PageIntro from '@/components/state/PageIntro'
import JobBoard from '@/components/state/JobBoard'
import { stateMetadata } from '../state-meta'

type Props = { params: Promise<{ state: string }> }
export const generateMetadata = ({ params }: Props) => stateMetadata(params, 'Job openings')

export default async function JobsPage({ params }: Props) {
  const { state } = await params
  const section = (await getStateSection(state))!
  const jobs = await getStateJobs(state)

  return (
    <>
      <PageIntro label={`${section.name} jobs`} title="Job openings">
        Open jobs with employers in {section.name}, including roles at America Works. Postings come down after their closing date.
      </PageIntro>
      <section className="py-16 md:py-20 bg-gray-50">
        <div className="max-w-container mx-auto px-8">
          <JobBoard jobs={jobs} />
        </div>
      </section>
    </>
  )
}

import { getOffices } from '@/utils/content'
import { getStateSection } from '@/utils/state-content'
import JobseekersFormClient from '@/app/jobseekers-form/JobseekersFormClient'
import { stateMetadata } from '../state-meta'

type Props = { params: Promise<{ state: string }> }
export const generateMetadata = ({ params }: Props) =>
  stateMetadata(params, 'Get started', 'Tell us about yourself and our team will contact you and help you through the application.')

// The jobseeker form from /jobseekers-form, shown under the state sub-nav.
export default async function StateApplyPage({ params }: Props) {
  const { state } = await params
  const section = (await getStateSection(state))!
  const offices = getOffices().map((o) => ({ title: o.title, state: o.state, zip: o.zip }))
  return <JobseekersFormClient offices={offices} section={{ slug: section.slug, name: section.name, code: section.code }} />
}

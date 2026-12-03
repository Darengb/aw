import { ChevronDown } from 'lucide-react'
import RichText from './RichText'
import type { StateFaq } from '@/utils/state-content-shared'

// Native <details> keeps the answers keyboard and screen-reader friendly.
export default function StateFaqList({ faqs }: { faqs: StateFaq[] }) {
  if (!faqs.length) return null
  return (
    <div className="divide-y divide-gray-200 border-y border-gray-200">
      {faqs.map((faq) => (
        <details key={faq.slug} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-display text-[1.375rem] leading-snug text-black [&::-webkit-details-marker]:hidden">
            <span>{faq.question}</span>
            <ChevronDown className="w-5 h-5 shrink-0 text-gray-400 transition-transform duration-300 group-open:rotate-180" aria-hidden />
          </summary>
          <div className="pb-6 pr-10 text-[1.0625rem] leading-relaxed text-gray-700">
            <RichText content={faq.answer} />
          </div>
        </details>
      ))}
    </div>
  )
}

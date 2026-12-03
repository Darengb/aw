import Link from 'next/link'
import { Megaphone, ArrowRight } from 'lucide-react'

export default function AnnouncementBar({ text, url }: { text: string; url?: string }) {
  if (!text?.trim()) return null
  const body = (
    <span className="inline-flex items-start gap-3">
      <Megaphone className="w-4 h-4 mt-0.5 shrink-0 text-aw-red" aria-hidden />
      <span>{text}</span>
      {url && <ArrowRight className="w-4 h-4 mt-0.5 shrink-0" aria-hidden />}
    </span>
  )
  return (
    <div role="region" aria-label="Announcement" className="bg-aw-red/[0.06] border-b border-aw-red/15 text-gray-900">
      <div className="max-w-container mx-auto px-4 md:px-8 py-3 text-[0.9375rem] leading-snug">
        {url ? (
          <Link href={url} className="no-underline text-gray-900 hover:text-aw-red transition-colors">{body}</Link>
        ) : body}
      </div>
    </div>
  )
}

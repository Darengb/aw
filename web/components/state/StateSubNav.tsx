'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { StateSectionRef } from '@/utils/state-content-shared'

export default function StateSubNav({ section, applyUrl, applyLabel }: {
  section: StateSectionRef
  applyUrl?: string
  applyLabel?: string
}) {
  const pathname = usePathname()
  const base = `/${section.slug}`
  const links = [
    { href: base, label: `${section.name} home` },
    { href: `${base}/services`, label: 'Services' },
    { href: `${base}/documents`, label: 'Documents' },
    { href: `${base}/jobs`, label: 'Jobs' },
    { href: `${base}/events`, label: 'Events' },
    { href: `${base}/offices`, label: 'Offices' },
  ]

  return (
    <nav aria-label={`${section.name} section`} className="state-subnav sticky top-[80px] z-[999] mt-[80px] bg-aw-blue text-white shadow-[0_6px_20px_rgba(50,59,151,0.18)]">
      <div className="max-w-container mx-auto px-4 md:px-8 flex items-center gap-2 md:gap-6">
        <span className="hidden lg:inline font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.15em] text-white/70 whitespace-nowrap py-3.5">
          // {section.name}
        </span>
        <ul className="flex flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-0 p-0 list-none">
          {links.map((link) => {
            const active = link.href === base ? pathname === base : pathname.startsWith(link.href)
            return (
              <li key={link.href} className="shrink-0">
                <Link
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`block px-3 py-3.5 text-[0.875rem] font-semibold no-underline whitespace-nowrap border-b-2 transition-colors duration-200 ${
                    active ? 'border-white text-white' : 'border-transparent text-white/75 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            )
          })}
        </ul>
        {applyUrl && (
          <a
            href={applyUrl}
            className="hidden md:inline-flex shrink-0 items-center px-4 py-2 rounded-md bg-white text-aw-blue text-[0.8125rem] font-bold no-underline transition-transform duration-200 hover:-translate-y-0.5"
            {...(applyUrl.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {applyLabel || 'Apply'}
          </a>
        )}
      </div>
    </nav>
  )
}

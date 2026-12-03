'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { useNavScrollState } from '@/hooks/useNavScrollState'
import type { StateSectionRef } from '@/utils/state-content-shared'

export default function StateSubNav({ section, applyUrl, applyLabel, portalUrl, portalLabel }: {
  section: StateSectionRef
  applyUrl?: string
  applyLabel?: string
  portalUrl?: string
  portalLabel?: string
}) {
  const pathname = usePathname()
  const base = `/${section.slug}`
  // Like the main nav: white text over the homepage photo, then light glass
  // with dark text past the photo and on pages without one.
  const scroll = useNavScrollState()
  const overlay = pathname === base && scroll !== 'below-hero'
  const portal = portalUrl ? (
      <li key="portal" className="shrink-0 md:hidden">
        <a href={portalUrl} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-1.5 px-3 py-3.5 text-[0.875rem] font-semibold no-underline whitespace-nowrap ${overlay ? 'text-white/75 hover:text-white' : 'text-gray-600 hover:text-black'}`}>
          {portalLabel || 'Client login'} <ExternalLink className="w-3.5 h-3.5" aria-hidden /><span className="sr-only">(opens in a new tab)</span>
        </a>
      </li>
  ) : null
  const links = [
    { href: base, label: `${section.name} home` },
    { href: `${base}/services`, label: 'Services' },
    { href: `${base}/documents`, label: 'Documents' },
    { href: `${base}/jobs`, label: 'Jobs' },
    { href: `${base}/events`, label: 'Events' },
    { href: `${base}/offices`, label: 'Offices' },
  ]

  // Fixed like the main nav (html/body overflow-x: hidden stops sticky from
  // working); the spacer keeps page content below both bars.
  return (
    <>
    <div aria-hidden className="h-[134px]" />
    <nav aria-label={`${section.name} section`} className={`state-subnav fixed inset-x-0 top-[80px] z-[999] h-[54px] transition-[background-color,box-shadow,border-color] duration-300 ${overlay ? 'text-white bg-white/[0.05] backdrop-blur-[12px] border-y border-white/15' : 'text-gray-800 bg-white/90 backdrop-blur-[12px] border-y border-gray-200 shadow-[0_6px_20px_rgba(0,0,0,0.04)]'}`}>
      <div className="max-w-container h-full mx-auto px-4 md:px-8 flex items-center gap-2 md:gap-6">
        <span className={`hidden lg:inline font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.15em] whitespace-nowrap py-3.5 ${overlay ? 'text-white/70' : 'text-aw-red'}`}>
          // {section.name}
        </span>
        <ul className="flex flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-0 p-0 list-none">
          {links.map((link, i) => {
            const active = link.href === base ? pathname === base : pathname.startsWith(link.href)
            const item = (
              <li key={link.href} className="shrink-0">
                <Link
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`block px-3 py-3.5 text-[0.875rem] font-semibold no-underline whitespace-nowrap border-b-2 transition-colors duration-200 ${
                    active
                      ? (overlay ? 'border-white text-white' : 'border-aw-blue text-black')
                      : (overlay ? 'border-transparent text-white/75 hover:text-white' : 'border-transparent text-gray-600 hover:text-black')
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            )
            // On phones the client login sits right after the home link so it stays in view.
            return i === 0 && portal ? [item, portal] : item
          })}
        </ul>
        {portalUrl && (
          <a href={portalUrl} target="_blank" rel="noopener noreferrer" className={`hidden md:inline-flex shrink-0 items-center gap-1.5 text-[0.8125rem] font-semibold no-underline whitespace-nowrap ${overlay ? 'text-white/85 hover:text-white' : 'text-gray-700 hover:text-black'}`}>
            {portalLabel || 'Client login'} <ExternalLink className="w-3.5 h-3.5" aria-hidden /><span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
        {applyUrl && (
          <a
            href={applyUrl}
            className={`hidden md:inline-flex shrink-0 items-center px-4 py-2 rounded-md text-[0.8125rem] font-bold no-underline transition-all duration-200 hover:-translate-y-0.5 ${overlay ? 'bg-white text-aw-blue' : 'bg-aw-blue text-white hover:bg-aw-blue-dark'}`}
            {...(applyUrl.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {applyLabel || 'Apply'}
          </a>
        )}
      </div>
    </nav>
    </>
  )
}

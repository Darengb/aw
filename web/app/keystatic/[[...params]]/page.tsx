import { notFound } from 'next/navigation'
import { keystaticMode } from '@/lib/keystatic-storage'
import KeystaticApp from '../keystatic'

export const metadata = { title: 'America Works content editor', robots: { index: false } }

export default function Page() {
  if (keystaticMode() === 'off') notFound()
  return <KeystaticApp />
}

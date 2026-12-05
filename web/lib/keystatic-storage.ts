// Chooses where Keystatic saves edits.
//
// NEXT_PUBLIC_KEYSTATIC_STORAGE:
//   github  editors sign in with GitHub; saves commit to main and Vercel redeploys
//   cloud   editors sign in with Keystatic Cloud (needs NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT)
//   local   writes to the local checkout (development only)
//
// Production never uses local mode: Keystatic's local API has no login, so
// /keystatic stays switched off until github or cloud is configured.

export type KeystaticMode = 'github' | 'cloud' | 'local' | 'off'

export function keystaticMode(): KeystaticMode {
  const raw = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE
  if (raw === 'github' || raw === 'cloud') return raw
  if (process.env.NODE_ENV === 'development') return 'local'
  return 'off'
}

export function keystaticStorage() {
  const mode = keystaticMode()
  if (mode === 'github') {
    return {
      kind: 'github' as const,
      repo: { owner: 'Darengb', name: 'aw' },
      // The Next app lives in web/, so repo paths need this prefix.
      pathPrefix: 'web',
    }
  }
  if (mode === 'cloud') {
    return { kind: 'cloud' as const, pathPrefix: 'web' }
  }
  return { kind: 'local' as const }
}

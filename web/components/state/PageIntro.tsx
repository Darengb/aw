export default function PageIntro({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="pt-16 md:pt-20 pb-12 bg-white border-b border-gray-200">
      <div className="max-w-container mx-auto px-8">
        <div className="max-w-3xl">
          <div className="font-mono text-xs uppercase tracking-[0.15em] text-gray-500 mb-4">// {label}</div>
          <h1 className="font-display text-4xl md:text-5xl font-normal leading-tight tracking-tight text-black mb-5">{title}</h1>
          {children && <div className="text-lg text-gray-600 leading-relaxed">{children}</div>}
        </div>
      </div>
    </section>
  )
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded border border-dashed border-gray-300 bg-gray-50 px-8 py-14 text-center text-gray-600">
      {children}
    </div>
  )
}

import { useState, type ReactNode } from 'react'
import { BookOpen, GraduationCap } from 'lucide-react'
import { ovaConfig } from '../ova.config'
import { AboutModal } from './AboutModal'
import { Footer } from './Footer'

export function Layout({ children }: { children: ReactNode }) {
  const [aboutOpen, setAboutOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(1200px_600px_at_10%_-10%,#e0e7ff_0%,transparent_55%),radial-gradient(900px_500px_at_100%_0%,#fae8ff_0%,transparent_50%)]">
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <div
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-fuchsia-500 text-sm font-black text-white shadow-lift"
            aria-hidden="true"
          >
            {String(ovaConfig.numero).padStart(2, '0')}
          </div>

          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand-600">
              <GraduationCap size={13} aria-hidden="true" />
              <span className="truncate">{ovaConfig.disciplina}</span>
            </p>
            <h1 className="truncate text-base font-extrabold leading-tight text-slate-900 sm:text-lg">
              {ovaConfig.tituloCurto}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm font-bold text-brand-700 shadow-sm transition hover:border-brand-300 hover:bg-brand-50 active:scale-[0.98]"
          >
            <BookOpen size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Sobre o OVA</span>
            <span className="sr-only sm:hidden">Sobre o objeto de aprendizagem</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>

      <Footer onOpenAbout={() => setAboutOpen(true)} />
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  )
}

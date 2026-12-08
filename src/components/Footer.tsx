import { Info } from 'lucide-react'
import { GitHubIcon } from './ui'
import { ovaConfig } from '../ova.config'

export function Footer({ onOpenAbout }: { onOpenAbout: () => void }) {
  return (
    <footer className="sticky bottom-0 z-20 border-t border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-1.5 px-4 py-2.5 text-[11px] text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-xs">
        <p className="leading-snug">
          <span className="font-extrabold text-slate-800">
            © {ovaConfig.ano} {ovaConfig.autor.nome}
          </span>{' '}
          · {ovaConfig.autor.cargo} · IFPR — {ovaConfig.autor.campus} · OVA{' '}
          {String(ovaConfig.numero).padStart(2, '0')}
        </p>

        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="chip hidden bg-emerald-50 text-emerald-700 sm:inline-flex">
            Conteúdo {ovaConfig.licencaConteudo}
          </span>
          <span className="chip hidden bg-sky-50 text-sky-700 sm:inline-flex">
            Código {ovaConfig.licencaCodigo}
          </span>
          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center gap-1 font-bold text-brand-700 underline-offset-2 hover:underline"
          >
            <Info size={13} aria-hidden="true" /> Sobre
          </button>
          <a
            href={ovaConfig.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-bold text-brand-700 underline-offset-2 hover:underline"
          >
            <GitHubIcon size={13} /> Repositório
          </a>
        </div>
      </div>
    </footer>
  )
}

import { useEffect, useRef } from 'react'
import { ExternalLink, ShieldCheck, Target, X } from 'lucide-react'
import { ovaConfig } from '../ova.config'
import { GitHubIcon } from './ui'

type Props = { open: boolean; onClose: () => void }

export function AboutModal({ open, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-brand-50 to-fuchsia-50 px-5 py-4 sm:px-7">
          <div>
            <span className="chip bg-brand-600 text-white">{ovaConfig.categoria}</span>
            <h2 id="about-title" className="mt-2 text-xl font-black leading-tight text-slate-900 sm:text-2xl">
              {ovaConfig.titulo}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{ovaConfig.subtitulo}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-slate-900"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5 text-sm sm:px-7">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Disciplina(s) vinculada(s)</dt>
              <dd className="mt-1 font-semibold text-slate-800">{ovaConfig.disciplinasVinculadas.join(' · ')}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Público-alvo</dt>
              <dd className="mt-1 font-semibold text-slate-800">{ovaConfig.publico}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Autor</dt>
              <dd className="mt-1 font-semibold text-slate-800">
                {ovaConfig.autor.nome} — {ovaConfig.autor.cargo}
                <br />
                {ovaConfig.autor.instituicao} — {ovaConfig.autor.campus}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Ano de publicação</dt>
              <dd className="mt-1 font-semibold text-slate-800">{ovaConfig.ano}</dd>
            </div>
          </dl>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <Target size={16} className="text-brand-600" aria-hidden="true" /> Objetivos de aprendizagem
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
              {ovaConfig.objetivos.map((objetivo) => (
                <li key={objetivo}>{objetivo}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Descrição</h3>
            <p className="mt-1 leading-relaxed text-slate-700">{ovaConfig.descricao}</p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <p className="flex items-center gap-2 font-bold text-emerald-800">
              <ShieldCheck size={16} aria-hidden="true" /> Licenciamento
            </p>
            <p className="mt-1 text-emerald-900/90">
              Conteúdo sob {ovaConfig.licencaConteudo}; código-fonte sob licença {ovaConfig.licencaCodigo}. Uso
              educacional livre, com atribuição ao autor e à instituição.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={ovaConfig.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              <GitHubIcon size={16} /> Repositório no GitHub
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            Produção didático-tecnológica individual desenvolvida para o Curso Técnico em Informática Integrado ao
            Ensino Médio do IFPR, no contexto do RSC III (Resolução CONSUP/IFPR nº 63/2022, item 20-n). Aplicação 100%
            client-side, sem backend ou APIs pagas.
          </p>
        </div>
      </div>
    </div>
  )
}

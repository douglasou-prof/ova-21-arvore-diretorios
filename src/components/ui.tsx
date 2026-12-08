import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { CheckCircle2, Info, Lightbulb, RotateCcw, Trophy, XCircle } from 'lucide-react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`surface p-4 sm:p-5 ${className}`}>{children}</section>
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

export function PrimaryButton({ className = '', children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lift transition hover:bg-brand-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${className}`}
    >
      {children}
    </button>
  )
}

export function GhostButton({ className = '', children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  )
}

export function RestartButton({ onClick }: { onClick: () => void }) {
  return (
    <GhostButton onClick={onClick}>
      <RotateCcw size={16} aria-hidden="true" /> Reiniciar desafio
    </GhostButton>
  )
}

export function Progress({
  value,
  max,
  label = 'Progresso',
}: {
  value: number
  max: number
  label?: string
}) {
  const pct = max === 0 ? 0 : Math.min(100, Math.round((value / max) * 100))
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-600">
        <span>{label}</span>
        <span>
          {value}/{max}
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export function ScorePill({ score, total }: { score: number; total: number }) {
  return (
    <span className="chip border border-amber-200 bg-amber-50 text-amber-800">
      <Trophy size={14} aria-hidden="true" />
      {score} / {total} pontos
    </span>
  )
}

type FeedbackStatus = 'correct' | 'wrong' | 'info'

const feedbackStyles: Record<FeedbackStatus, { box: string; icon: ReactNode; label: string }> = {
  correct: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: <CheckCircle2 size={18} aria-hidden="true" />,
    label: 'Muito bem!',
  },
  wrong: {
    box: 'border-rose-200 bg-rose-50 text-rose-900',
    icon: <XCircle size={18} aria-hidden="true" />,
    label: 'Quase lá!',
  },
  info: {
    box: 'border-sky-200 bg-sky-50 text-sky-900',
    icon: <Info size={18} aria-hidden="true" />,
    label: 'Dica',
  },
}

export function Feedback({
  status,
  title,
  children,
}: {
  status: FeedbackStatus
  title?: string
  children: ReactNode
}) {
  const style = feedbackStyles[status]
  return (
    <div className={`animate-pop rounded-xl border p-3 text-sm ${style.box}`} role="status" aria-live="polite">
      <p className="flex items-center gap-2 font-extrabold">
        {style.icon}
        {title ?? style.label}
      </p>
      <div className="mt-1 leading-relaxed">{children}</div>
    </div>
  )
}

export function SectionTitle({
  icon,
  title,
  hint,
}: {
  icon?: ReactNode
  title: string
  hint?: string
}) {
  return (
    <div className="mb-3 flex items-start gap-2">
      {icon ? <span className="mt-0.5 text-brand-600">{icon}</span> : null}
      <div>
        <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
        {hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
      </div>
    </div>
  )
}

export function StatBox({
  label,
  value,
  tone = 'default',
}: {
  label: string
  value: ReactNode
  tone?: 'default' | 'good' | 'warn'
}) {
  const tones = {
    default: 'bg-slate-50 text-slate-900',
    good: 'bg-emerald-50 text-emerald-800',
    warn: 'bg-amber-50 text-amber-800',
  }
  return (
    <div className={`rounded-xl px-3 py-2 ${tones[tone]}`}>
      <p className="text-[10px] font-bold uppercase tracking-wide opacity-70">{label}</p>
      <p className="text-lg font-black leading-tight">{value}</p>
    </div>
  )
}

export function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
      <Lightbulb size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

export function GitHubIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  )
}

import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleHelp,
  CornerDownLeft,
  FolderTree,
  Home,
  MapPin,
  Sparkles,
  Target,
  Terminal as TerminalIcon,
  Trophy,
} from 'lucide-react'
import { Layout } from './components/Layout'
import { FileTree, type FsNode } from './components/FileTree'
import {
  Card,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import { ovaConfig } from './ova.config'

/* ------------------------------------------------------------------ */
/* Sistema de arquivos fixo (simulado)                                */
/* ------------------------------------------------------------------ */

const TREE: FsNode = {
  name: '/',
  type: 'dir',
  children: [
    {
      name: 'home',
      type: 'dir',
      children: [
        {
          name: 'aluno',
          type: 'dir',
          children: [
            {
              name: 'Documentos',
              type: 'dir',
              children: [
                { name: 'relatorio.pdf', type: 'file' },
                { name: 'tarefas.txt', type: 'file' },
              ],
            },
            {
              name: 'Imagens',
              type: 'dir',
              children: [
                { name: 'logo.png', type: 'file' },
                { name: 'foto-ferias.jpg', type: 'file' },
              ],
            },
            {
              name: 'Downloads',
              type: 'dir',
              children: [{ name: 'instalador.zip', type: 'file' }],
            },
            {
              name: 'projetos',
              type: 'dir',
              children: [
                {
                  name: 'web',
                  type: 'dir',
                  children: [
                    { name: 'index.html', type: 'file' },
                    { name: 'estilo.css', type: 'file' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    { name: 'etc', type: 'dir', children: [{ name: 'hosts', type: 'file' }] },
    {
      name: 'var',
      type: 'dir',
      children: [
        {
          name: 'log',
          type: 'dir',
          children: [{ name: 'sistema.log', type: 'file' }],
        },
      ],
    },
  ],
}

const DEFAULT_EXPANDED = ['/', '/home', '/home/aluno', '/home/aluno/projetos']

/* ------------------------------------------------------------------ */
/* Utilidades de caminho                                              */
/* ------------------------------------------------------------------ */

function normalizeInput(raw: string): string {
  let value = raw.trim()
  value = value.replace(/^cd\s+/i, '').trim()
  value = value.replace(/\s+/g, '')
  value = value.replace(/\/{2,}/g, '/')
  if (value.length > 1) value = value.replace(/\/+$/, '')
  return value
}

function resolvePath(cwd: string, input: string): string {
  const clean = normalizeInput(input)
  if (!clean) return cwd
  const segments = clean.startsWith('/') ? [] : cwd.split('/').filter(Boolean)
  for (const part of clean.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') segments.pop()
    else segments.push(part)
  }
  return `/${segments.join('/')}`
}

function samePath(a: string, b: string): boolean {
  return normalizeInput(a).toLowerCase() === normalizeInput(b).toLowerCase()
}

function nodeAt(path: string): FsNode | null {
  if (path === '/') return TREE
  const segments = path.split('/').filter(Boolean)
  let current: FsNode = TREE
  for (const segment of segments) {
    const next = current.children?.find(
      (child) => child.name.toLowerCase() === segment.toLowerCase(),
    )
    if (!next) return null
    current = next
  }
  return current
}

function nodeName(path: string): string {
  if (path === '/') return '/'
  const segments = path.split('/').filter(Boolean)
  return segments[segments.length - 1] ?? '/'
}

function dirOf(path: string): string {
  const node = nodeAt(path)
  if (node?.type === 'dir') return path
  const segments = path.split('/').filter(Boolean)
  segments.pop()
  return segments.length === 0 ? '/' : `/${segments.join('/')}`
}

function shortPrompt(cwd: string): string {
  if (cwd === '/home/aluno') return '~'
  if (cwd.startsWith('/home/aluno/')) return `~/${cwd.slice('/home/aluno/'.length)}`
  return cwd
}

/* ------------------------------------------------------------------ */
/* Desafios                                                           */
/* ------------------------------------------------------------------ */

type Choice = { text: string; ok: boolean; why: string }

type Challenge = {
  id: number
  kind: 'absoluto' | 'relativo' | 'escolha'
  cwd: string
  target: string
  prompt: string
  hint: string
  explain: string
  options?: Choice[]
}

const CHALLENGES: Challenge[] = [
  {
    id: 1,
    kind: 'absoluto',
    cwd: '/',
    target: '/home/aluno/Documentos/relatorio.pdf',
    prompt: 'Qual é o caminho ABSOLUTO do arquivo relatorio.pdf?',
    hint: 'Caminho absoluto começa na raiz (/) e lista TODAS as pastas até o arquivo, uma por uma.',
    explain:
      'O caminho absoluto começa em / e percorre a hierarquia inteira: /home → /home/aluno → Documentos → relatorio.pdf. Ele funciona de qualquer pasta em que você esteja.',
  },
  {
    id: 2,
    kind: 'relativo',
    cwd: '/home/aluno',
    target: '/home/aluno/Imagens/logo.png',
    prompt:
      'Estando em /home/aluno, escreva o caminho RELATIVO até a imagem logo.png, que fica na pasta Imagens.',
    hint: 'O caminho relativo parte da posição atual e não começa com /. Basta indicar o que falta a partir daqui.',
    explain:
      'Imagens/logo.png é relativo: o sistema junta a posição atual (/home/aluno) com o restante digitado. Também vale ./Imagens/logo.png, porque . representa a pasta atual.',
  },
  {
    id: 3,
    kind: 'relativo',
    cwd: '/home/aluno/projetos/web',
    target: '/home/aluno/projetos',
    prompt: 'Você está em /home/aluno/projetos/web. Usando .., escreva o caminho relativo que leva à pasta projetos.',
    hint: '.. significa "pasta acima". Daqui, uma única subida já cai dentro de projetos.',
    explain:
      '.. volta um nível na hierarquia: de /home/aluno/projetos/web para /home/aluno/projetos. Digitar .. é o mesmo que digitar ../.',
  },
  {
    id: 4,
    kind: 'escolha',
    cwd: '/home/aluno/Documentos',
    target: '/home/aluno/Imagens',
    prompt: 'Qual comando leva de /home/aluno/Documentos até /home/aluno/Imagens?',
    hint: 'Primeiro suba para /home/aluno com .. e só depois entre em Imagens.',
    explain:
      'cd ../Imagens sobe um nível (..) até /home/aluno e entra em Imagens. A barra inicial em /Imagens faria o sistema procurar uma pasta Imagens na raiz.',
    options: [
      {
        text: 'cd ../Imagens',
        ok: true,
        why: 'Isso mesmo: .. sobe de Documentos para /home/aluno e Imagens entra na pasta certa.',
      },
      {
        text: 'cd /Imagens',
        ok: false,
        why: 'A barra inicial cria um caminho absoluto: o sistema procuraria /Imagens na raiz do disco, e essa pasta não existe na árvore.',
      },
      {
        text: 'cd Imagens',
        ok: false,
        why: 'Sem o .., o sistema procuraria /home/aluno/Documentos/Imagens, que não existe.',
      },
      {
        text: 'cd ../../Imagens',
        ok: false,
        why: 'Dois .. sobem demais: de Documentos para aluno e depois para /home. O resultado seria /home/Imagens.',
      },
    ],
  },
  {
    id: 5,
    kind: 'escolha',
    cwd: '/home/aluno/Imagens',
    target: '/home/aluno/Imagens',
    prompt: 'Você está em /home/aluno/Imagens. O que acontece ao executar cd .?',
    hint: 'Um único ponto não sobe nem desce: ele aponta para a própria pasta.',
    explain:
      '. representa a pasta atual. Por isso cd . não muda nada: você continua em /home/aluno/Imagens. Já .. sobe um nível e / leva à raiz.',
    options: [
      {
        text: 'Continua em /home/aluno/Imagens',
        ok: true,
        why: 'Certo! O ponto sozinho significa "esta pasta", então a posição não muda.',
      },
      {
        text: 'Sobe para /home/aluno',
        ok: false,
        why: 'Para subir um nível o símbolo é .. (dois pontos), não um ponto sozinho.',
      },
      {
        text: 'Vai para a raiz /',
        ok: false,
        why: 'A raiz é representada por uma única barra /.',
      },
      {
        text: 'Entra numa pasta chamada "."',
        ok: false,
        why: 'Não existe pasta com esse nome: o ponto é um atalho para a pasta atual.',
      },
    ],
  },
  {
    id: 6,
    kind: 'relativo',
    cwd: '/home/aluno/projetos/web',
    target: '/home/aluno/Downloads',
    prompt:
      'Você está em /home/aluno/projetos/web e quer guardar um arquivo em Downloads. Escreva o caminho RELATIVO até /home/aluno/Downloads.',
    hint: 'São dois níveis acima: web → projetos → aluno. Use ../ duas vezes antes de entrar em Downloads.',
    explain:
      '../../Downloads: o primeiro .. leva a projetos, o segundo leva a aluno e então entramos em Downloads. O caminho absoluto equivalente é /home/aluno/Downloads.',
  },
]

/* ------------------------------------------------------------------ */
/* Terminal decorativo                                                */
/* ------------------------------------------------------------------ */

type TerminalLine = { cmd: string; out: string; ok: boolean }

function TerminalPanel({ cwd, lines }: { cwd: string; lines: TerminalLine[] }) {
  return (
    <Card className="overflow-hidden !p-0">
      <div className="flex items-center gap-2 border-b border-slate-700 bg-slate-800 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
        <p className="ml-2 flex items-center gap-1.5 text-xs font-bold text-slate-300">
          <TerminalIcon size={14} aria-hidden="true" /> Terminal do aluno
        </p>
      </div>
      <div className="space-y-1.5 bg-slate-900 px-4 py-3 font-mono text-[11px] leading-relaxed text-slate-100 sm:text-xs">
        <p className="break-all text-slate-400">
          aluno@ifpr:{shortPrompt(cwd)}$ <span className="text-emerald-300">pwd</span>
        </p>
        <p className="break-all text-slate-400">{cwd}</p>
        {lines.length === 0 ? (
          <p className="text-slate-500">
            Digite uma resposta nos desafios e veja o comando aparecer aqui…
            <span className="ml-1 inline-block h-3 w-2 animate-pulse bg-emerald-300 align-middle" aria-hidden="true" />
          </p>
        ) : (
          lines.map((line, index) => (
            <div key={`${line.cmd}-${index}`} className="space-y-0.5">
              <p className="break-all">
                <span className="text-slate-500">aluno@ifpr:{shortPrompt(cwd)}$</span>{' '}
                <span className="text-emerald-300">{line.cmd}</span>
              </p>
              <p className={`break-all ${line.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                {line.ok ? '→' : '✗'} {line.out}
              </p>
            </div>
          ))
        )}
        <p className="flex items-center gap-1 text-slate-500">
          <CornerDownLeft size={12} aria-hidden="true" /> linha de comando simulada
        </p>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

type FeedbackState = { status: 'correct' | 'wrong' | 'info'; title?: string; text: string }

export default function App() {
  const [challengeIndex, setChallengeIndex] = useState(0)
  const [position, setPosition] = useState(CHALLENGES[0].cwd)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(DEFAULT_EXPANDED))
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)
  const [solved, setSolved] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [lines, setLines] = useState<TerminalLine[]>([])
  const [chosen, setChosen] = useState<string | null>(null)

  const challenge = CHALLENGES[challengeIndex]
  const isSolved = solved.includes(challenge.id)
  const allSolved = solved.length === CHALLENGES.length

  const currentName = useMemo(() => nodeName(position), [position])

  const register = (cmd: string, out: string, ok: boolean) => {
    setLines((current) => [...current, { cmd, out, ok }].slice(-4))
  }

  const toggleNode = (path: string) => {
    const node = nodeAt(path)
    if (!node) return
    if (node.type === 'dir') {
      setExpanded((current) => {
        const next = new Set(current)
        if (next.has(path)) next.delete(path)
        else next.add(path)
        return next
      })
      setPosition(path)
      setChosen(null)
      const parent = path.split('/').slice(0, -1).join('/') || '/'
      setExpanded((current) => {
        const next = new Set(current)
        next.add(parent)
        return next
      })
      setFeedback(null)
    } else {
      setFeedback({
        status: 'info',
        title: 'Arquivo selecionado',
        text: `${path} é um arquivo, não uma pasta. Para "entrar" nele você usaria um programa, como um leitor de PDF ou um navegador.`,
      })
    }
  }

  const markCorrect = (text: string, cmd: string, out: string) => {
    setFeedback({ status: 'correct', text })
    register(cmd, out, true)
    if (!isSolved) {
      setSolved((current) => [...current, challenge.id])
      setScore((value) => value + 10)
    }
    const destination = dirOf(challenge.target)
    setPosition(destination)
    const segments = destination.split('/').filter(Boolean)
    setExpanded((current) => {
      const next = new Set(current)
      let acc = ''
      next.add('/')
      for (const segment of segments) {
        acc += `/${segment}`
        next.add(acc)
      }
      return next
    })
  }

  const markWrong = (text: string, cmd: string, out: string) => {
    setFeedback({ status: 'wrong', text })
    register(cmd, out, false)
  }

  const checkText = () => {
    const clean = normalizeInput(answer)
    if (!clean) {
      setFeedback({ status: 'info', text: 'Escreva um caminho antes de conferir. Você pode usar a árvore para se orientar.' })
      return
    }

    const resolved = resolvePath(challenge.cwd, clean)
    const cmd = challenge.kind === 'absoluto' ? `ls ${clean}` : `cd ${clean}`
    const resolvedOut = `agora em ${resolved}`

    if (challenge.kind === 'absoluto') {
      if (!clean.startsWith('/')) {
        markWrong(
          `"${clean}" é um caminho relativo: ele dependeria da pasta em que você está. Um caminho absoluto sempre começa com /, na raiz.`,
          cmd,
          `caminho relativo: ${resolved}`,
        )
        return
      }
      if (samePath(resolved, challenge.target)) {
        markCorrect(challenge.explain, cmd, resolvedOut)
        return
      }
      if (nodeAt(resolved)) {
        markWrong(
          `O caminho ${resolved} existe na árvore, mas não é o arquivo pedido. Confira cada pasta do percurso a partir da raiz.`,
          cmd,
          `caminho existe, mas é outro nó: ${resolved}`,
        )
        return
      }
      markWrong(
        `O caminho ${resolved} não existe na árvore. Verifique se você escreveu o nome de cada pasta e do arquivo exatamente como aparecem.`,
        cmd,
        `caminho inexistente: ${resolved}`,
      )
      return
    }

    if (challenge.kind === 'relativo') {
      if (clean.startsWith('/')) {
        markWrong(
          `Você escreveu um caminho absoluto (${clean}). Ele até pode chegar ao destino, mas o desafio pede um caminho relativo: aquele que parte de ${challenge.cwd} sem começar com /.`,
          cmd,
          `caminho absoluto: ${resolved}`,
        )
        return
      }
      if (samePath(resolved, challenge.target)) {
        markCorrect(challenge.explain, cmd, resolvedOut)
        return
      }
      if (samePath(resolved, challenge.cwd)) {
        markWrong(
          `"${clean}" resolve para a própria pasta atual (${challenge.cwd}). Use .. para subir um nível e depois o nome da pasta de destino.`,
          cmd,
          `continua em ${resolved}`,
        )
        return
      }
      if (nodeAt(resolved)) {
        markWrong(
          `O caminho resolve para ${resolved}, que existe, mas não é o destino pedido (${challenge.target}).`,
          cmd,
          `resolve para ${resolved}`,
        )
        return
      }
      markWrong(
        `A partir de ${challenge.cwd}, "${clean}" resolve para ${resolved}, que não existe na árvore.`,
        cmd,
        `resolve para ${resolved} (inexistente)`,
      )
    }
  }

  const chooseOption = (option: Choice) => {
    setChosen(option.text)
    const command = challenge.id === 5 ? 'cd .' : option.text
    if (option.ok) {
      markCorrect(option.why, command, `agora em ${challenge.target}`)
    } else {
      markWrong(option.why, command, challenge.id === 5 ? 'resposta incorreta' : 'comando não chegou ao destino')
    }
  }

  const nextChallenge = () => {
    if (challengeIndex >= CHALLENGES.length - 1) return
    const next = challengeIndex + 1
    setChallengeIndex(next)
    setPosition(CHALLENGES[next].cwd)
    setAnswer('')
    setFeedback(null)
    setChosen(null)
  }

  const restart = () => {
    setChallengeIndex(0)
    setPosition(CHALLENGES[0].cwd)
    setExpanded(new Set(DEFAULT_EXPANDED))
    setAnswer('')
    setFeedback(null)
    setSolved([])
    setScore(0)
    setLines([])
    setChosen(null)
  }

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">Bloco E · Sistemas Operacionais</span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={CHALLENGES.length * 10} />
          <RestartButton onClick={restart} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 space-y-4">
          <Card>
            <SectionTitle
              icon={<FolderTree size={18} />}
              title="Árvore de diretórios"
              hint="Clique numa pasta para entrar nela e expandir seu conteúdo"
            />

            <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wide text-brand-700">
                <MapPin size={13} aria-hidden="true" /> Posição atual
              </p>
              <p className="mt-1 break-all font-mono text-sm font-bold text-brand-900" aria-live="polite">
                {position}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-brand-700">
                <Home size={12} aria-hidden="true" /> pasta aberta: {currentName}
              </p>
            </div>

            <div className="mt-3 max-h-[420px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-2">
              <FileTree
                nodes={[TREE]}
                parentPath="/"
                depth={0}
                expanded={expanded}
                currentPath={position}
                targetPath={challenge.target}
                onToggle={toggleNode}
              />
            </div>

            <p className="mt-2 text-[11px] font-semibold text-slate-500">
              A árvore é livre para explorar. Nos desafios relativos, considere sempre a pasta indicada em "Você está em".
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="chip bg-slate-100 text-slate-700">
                <code className="font-mono">/</code> raiz
              </span>
              <span className="chip bg-slate-100 text-slate-700">
                <code className="font-mono">.</code> pasta atual
              </span>
              <span className="chip bg-slate-100 text-slate-700">
                <code className="font-mono">..</code> pasta acima
              </span>
              <span className="chip bg-amber-100 text-amber-800">
                <Target size={12} aria-hidden="true" /> alvo do desafio
              </span>
            </div>
          </Card>

          <TerminalPanel cwd={position} lines={lines} />
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <SectionTitle
                icon={<Target size={18} />}
                title={`Desafio ${challengeIndex + 1} de ${CHALLENGES.length}`}
                hint={
                  challenge.kind === 'absoluto'
                    ? 'Responda com um caminho absoluto'
                    : challenge.kind === 'relativo'
                      ? 'Responda com um caminho relativo'
                      : 'Escolha a alternativa correta'
                }
              />
              <span className="chip bg-brand-50 text-brand-700">
                <Sparkles size={12} aria-hidden="true" />
                {challenge.kind === 'absoluto'
                  ? 'Absoluto'
                  : challenge.kind === 'relativo'
                    ? 'Relativo'
                    : 'Múltipla escolha'}
              </span>
            </div>

            <p className="text-sm font-semibold leading-relaxed text-slate-800">{challenge.prompt}</p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <StatBox label="Você está em" value={<span className="break-all font-mono text-xs">{challenge.cwd}</span>} />
              <StatBox
                label="Destino"
                value={<span className="break-all font-mono text-xs">{nodeName(challenge.target)}</span>}
                tone="warn"
              />
            </div>

            {challenge.kind === 'escolha' ? (
              <div className="mt-4 space-y-2">
                {challenge.options?.map((option, optionIndex) => {
                  const wasChosen = chosen === option.text
                  const showCorrect = isSolved && option.ok
                  const showWrong = wasChosen && !option.ok
                  return (
                    <button
                      key={option.text}
                      type="button"
                      onClick={() => chooseOption(option)}
                      aria-label={`Escolher alternativa ${option.text}`}
                      className={`flex min-h-[48px] w-full items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left font-mono text-[13px] font-bold transition active:scale-[0.99] ${
                        showCorrect
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                          : showWrong
                            ? 'border-rose-300 bg-rose-50 text-rose-900'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-brand-300 hover:bg-brand-50'
                      }`}
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-100 text-[11px] font-black text-slate-600">
                        {['A', 'B', 'C', 'D'][optionIndex] ?? optionIndex + 1}
                      </span>
                      <span className="break-all">{option.text}</span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="mt-4">
                <label htmlFor="resposta" className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Sua resposta
                </label>
                <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="resposta"
                    type="text"
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') checkText()
                    }}
                    placeholder={challenge.kind === 'absoluto' ? '/home/aluno/...' : 'Documentos/...'}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-400"
                    aria-describedby="dica-resposta"
                  />
                  <PrimaryButton type="button" onClick={checkText} aria-label="Conferir resposta">
                    <Check size={16} aria-hidden="true" /> Conferir
                  </PrimaryButton>
                </div>
              </div>
            )}

            <div className="mt-3" id="dica-resposta">
              {feedback ? (
                <Feedback status={feedback.status} title={feedback.title}>
                  {feedback.text}
                </Feedback>
              ) : (
                <Hint>{challenge.hint}</Hint>
              )}
            </div>

            {feedback && feedback.status !== 'correct' ? (
              <div className="mt-2">
                <Hint>{challenge.hint}</Hint>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {isSolved && !allSolved ? (
                <PrimaryButton type="button" onClick={nextChallenge} aria-label="Ir para o próximo desafio">
                  Próximo desafio <ArrowRight size={16} aria-hidden="true" />
                </PrimaryButton>
              ) : null}
              {isSolved && allSolved ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-2 text-sm font-black text-amber-800">
                  <Trophy size={16} aria-hidden="true" /> Todos os desafios concluídos!
                </span>
              ) : null}
              <GhostButton type="button" onClick={() => setAnswer('')} aria-label="Limpar campo de resposta">
                Limpar campo
              </GhostButton>
            </div>

            <div className="mt-4">
              <Progress value={solved.length} max={CHALLENGES.length} label="Desafios resolvidos" />
            </div>
          </Card>

          <Card>
            <SectionTitle
              icon={<CircleHelp size={18} />}
              title="Colinha do caminho"
              hint="Três símbolos resolvem quase tudo"
            />
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-mono text-lg font-black text-brand-700">/</p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  Barra no começo = caminho absoluto, contado a partir da raiz.
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-mono text-lg font-black text-brand-700">.</p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  Um ponto = a pasta em que você já está.
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="font-mono text-lg font-black text-brand-700">..</p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  Dois pontos = subir um nível na hierarquia.
                </p>
              </div>
            </div>
            {allSolved ? (
              <div className="mt-3">
                <Feedback status="correct" title="Missão cumprida">
                  Você localizou arquivos por caminho absoluto e relativo, usou .. para subir na hierarquia e entendeu
                  o papel do ponto. Reinicie para praticar de novo em outra ordem de raciocínio.
                </Feedback>
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </Layout>
  )
}

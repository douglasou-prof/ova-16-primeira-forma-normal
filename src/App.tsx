import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Check,
  Database,
  ListChecks,
  Lock,
  MoveRight,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Table2,
  Trophy,
} from 'lucide-react'
import { Layout } from './components/Layout'
import { Card, Hint, Progress, RestartButton, ScorePill, SectionTitle } from './components/ui'
import { ovaConfig } from './ova.config'
import { Spreadsheet } from './Spreadsheet'
import { StepIdentify } from './StepIdentify'
import { StepStructure } from './StepStructure'
import { StepDistribute } from './StepDistribute'
import { NormalizedResult, StepValidate } from './StepValidate'
import {
  MULTIVALUE_CELLS,
  ORDERED_CHIPS,
  TOTAL_POINTS,
  validateStructure,
  type TableForm,
  type TableId,
} from './data'

type LastAction = { key: string; ok: boolean; already?: boolean } | null

const STEPS = [
  { n: 1, title: 'Identificar', desc: 'Células multivaloradas', icon: ScanSearch },
  { n: 2, title: 'Criar tabelas', desc: 'Nome e chave primária', icon: Table2 },
  { n: 3, title: 'Distribuir', desc: 'Valores nas tabelas', icon: MoveRight },
  { n: 4, title: 'Validar', desc: 'Regras da 1FN', icon: ShieldCheck },
]

const TIPS = [
  'Célula multivalorada é aquela que guarda mais de um valor, como dois telefones separados por vírgula.',
  'Cada tabela precisa de uma chave primária: uma coluna que nunca se repete e identifica cada linha.',
  'Telefones e cursos podem se repetir para o mesmo aluno — por isso cada um merece uma linha própria.',
  'Na validação final, a 1FN é conferida em três pontos: valores atômicos, chave primária e vínculo por ID.',
]

const emptyForms = (): TableForm[] => [
  { name: '', pk: '' },
  { name: '', pk: '' },
  { name: '', pk: '' },
]

export default function App() {
  const [step, setStep] = useState(1)
  const [maxStep, setMaxStep] = useState(1)
  const [score, setScore] = useState(0)

  const [found, setFound] = useState<string[]>([])
  const [lastAction, setLastAction] = useState<LastAction>(null)
  const [wrongKey, setWrongKey] = useState<string | null>(null)
  const [step1Done, setStep1Done] = useState(false)

  const [forms, setForms] = useState<TableForm[]>(emptyForms)
  const [step2Checked, setStep2Checked] = useState(false)
  const [step2Done, setStep2Done] = useState(false)

  const [placement, setPlacement] = useState<Record<string, TableId>>({})
  const [selectedChip, setSelectedChip] = useState<string | null>(null)
  const [step3Checked, setStep3Checked] = useState(false)
  const [step3Done, setStep3Done] = useState(false)

  const [step4Checked, setStep4Checked] = useState(false)
  const [step4Done, setStep4Done] = useState(false)

  const structure = useMemo(() => validateStructure(forms), [forms])
  const distributionOk = ORDERED_CHIPS.every((chip) => placement[chip.id] === chip.table)
  const stepsDone = [step1Done, step2Done, step3Done, step4Done].filter(Boolean).length

  const markCell = (key: string) => {
    const cell = MULTIVALUE_CELLS.find((item) => item.key === key)
    if (!cell) {
      setLastAction({ key, ok: false })
      setWrongKey(key)
      window.setTimeout(() => setWrongKey(null), 650)
      return
    }
    if (found.includes(key)) {
      setLastAction({ key, ok: true, already: true })
      return
    }
    const next = [...found, key]
    setFound(next)
    setLastAction({ key, ok: true })
    if (next.length === MULTIVALUE_CELLS.length && !step1Done) {
      setStep1Done(true)
      setScore((value) => value + 20)
      setMaxStep((value) => Math.max(value, 2))
    }
  }

  const updateForm = (index: number, patch: Partial<TableForm>) => {
    setForms((prev) => prev.map((form, position) => (position === index ? { ...form, ...patch } : form)))
    setStep2Checked(false)
  }

  const checkStructure = () => {
    const result = validateStructure(forms)
    setStep2Checked(true)
    if (result.ok && !step2Done) {
      setStep2Done(true)
      setScore((value) => value + 20)
      setMaxStep((value) => Math.max(value, 3))
    }
  }

  const placeChip = (chipId: string, table: TableId) => {
    if (step3Done) return
    setPlacement((prev) => ({ ...prev, [chipId]: table }))
    setSelectedChip(null)
    setStep3Checked(false)
  }

  const removeChip = (chipId: string) => {
    if (step3Done) return
    setPlacement((prev) => {
      const next = { ...prev }
      delete next[chipId]
      return next
    })
    setStep3Checked(false)
  }

  const resetPlacement = () => {
    if (step3Done) return
    setPlacement({})
    setSelectedChip(null)
    setStep3Checked(false)
  }

  const checkDistribution = () => {
    const allPlaced = ORDERED_CHIPS.every((chip) => placement[chip.id])
    const ok = allPlaced && distributionOk
    setStep3Checked(true)
    if (ok && !step3Done) {
      setStep3Done(true)
      setScore((value) => value + 20)
      setMaxStep((value) => Math.max(value, 4))
    }
  }

  const validateFinal = () => {
    setStep4Checked(true)
    if (structure.ok && distributionOk && !step4Done) {
      setStep4Done(true)
      setScore((value) => value + 40)
    }
  }

  const restart = () => {
    setStep(1)
    setMaxStep(1)
    setScore(0)
    setFound([])
    setLastAction(null)
    setWrongKey(null)
    setStep1Done(false)
    setForms(emptyForms())
    setStep2Checked(false)
    setStep2Done(false)
    setPlacement({})
    setSelectedChip(null)
    setStep3Checked(false)
    setStep3Done(false)
    setStep4Checked(false)
    setStep4Done(false)
  }

  const goToStep = (target: number) => {
    if (target <= maxStep) setStep(target)
  }

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">
            <Database size={13} aria-hidden="true" /> Bloco D · Banco de Dados
          </span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
            Organizador de Planilha Bagunçada
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Primeira Forma Normal na prática: separe dados repetidos e multivalorados em tabelas organizadas e ligadas por
            ID.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={TOTAL_POINTS} />
          <span className="chip bg-slate-100 text-slate-700">
            <ListChecks size={13} aria-hidden="true" /> Etapas: {stepsDone}/4
          </span>
          <RestartButton onClick={restart} />
        </div>
      </div>

      <Card className="mb-4">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((item) => {
            const done = [step1Done, step2Done, step3Done, step4Done][item.n - 1]
            const active = step === item.n
            const locked = item.n > maxStep
            const Icon = item.icon
            return (
              <li key={item.n}>
                <button
                  type="button"
                  onClick={() => goToStep(item.n)}
                  disabled={locked}
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Etapa ${item.n}: ${item.title}${done ? ' (concluída)' : locked ? ' (bloqueada)' : ''}`}
                  className={`flex w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                    active
                      ? 'border-brand-400 bg-brand-50 ring-2 ring-brand-200'
                      : done
                        ? 'border-emerald-200 bg-emerald-50'
                        : locked
                          ? 'border-slate-200 bg-slate-50 opacity-70'
                          : 'border-slate-200 bg-white hover:border-brand-200'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-black ${
                      done
                        ? 'bg-emerald-600 text-white'
                        : active
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {done ? <Check size={15} aria-hidden="true" /> : locked ? <Lock size={13} aria-hidden="true" /> : <Icon size={15} aria-hidden="true" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-black text-slate-800">
                      {item.n}. {item.title}
                    </span>
                    <span className="block truncate text-[10px] text-slate-500">{item.desc}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="mt-3">
          <Progress value={stepsDone} max={4} label="Etapas concluídas" />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {step > 1 ? (
            <Card>
              <details>
                <summary className="cursor-pointer text-sm font-extrabold text-slate-700">
                  Ver a planilha original (referência)
                </summary>
                <div className="mt-3">
                  <Spreadsheet caption="Planilha original Alunos, usada como referência" />
                </div>
              </details>
            </Card>
          ) : null}

          {step === 1 ? (
            <StepIdentify
              found={found}
              lastAction={lastAction}
              wrongKey={wrongKey}
              onMark={markCell}
              done={step1Done}
              onNext={() => goToStep(2)}
            />
          ) : null}

          {step === 2 ? (
            <StepStructure
              forms={forms}
              results={structure.results}
              checked={step2Checked}
              done={step2Done}
              onChange={updateForm}
              onCheck={checkStructure}
              onNext={() => goToStep(3)}
            />
          ) : null}

          {step === 3 ? (
            <StepDistribute
              forms={forms}
              placement={placement}
              selected={selectedChip}
              checked={step3Checked}
              done={step3Done && distributionOk}
              onSelect={setSelectedChip}
              onPlace={placeChip}
              onRemove={removeChip}
              onReset={resetPlacement}
              onCheck={checkDistribution}
              onNext={() => goToStep(4)}
            />
          ) : null}

          {step === 4 ? (
            <StepValidate
              structureOk={structure.ok}
              distributionOk={distributionOk}
              checked={step4Checked}
              done={step4Done}
              onValidate={validateFinal}
              onRestart={restart}
              goToStep={goToStep}
            />
          ) : null}
        </div>

        <div className="space-y-4">
          <Card>
            <SectionTitle icon={<BookOpen size={18} />} title="As 3 regras da 1FN" hint="O que a Primeira Forma Normal exige" />
            <ul className="space-y-2">
              <li className="flex gap-2 rounded-xl bg-slate-50 p-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-[10px] font-black text-white">1</span>
                <div>
                  <p className="text-xs font-black text-slate-800">Valores atômicos</p>
                  <p className="text-[11px] leading-snug text-slate-600">Cada célula guarda um único valor — nada de “99999, 98888”.</p>
                </div>
              </li>
              <li className="flex gap-2 rounded-xl bg-slate-50 p-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-[10px] font-black text-white">2</span>
                <div>
                  <p className="text-xs font-black text-slate-800">Sem grupos repetidos</p>
                  <p className="text-[11px] leading-snug text-slate-600">Cada linha representa uma única coisa; o que se repete ganha tabela própria.</p>
                </div>
              </li>
              <li className="flex gap-2 rounded-xl bg-slate-50 p-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-[10px] font-black text-white">3</span>
                <div>
                  <p className="text-xs font-black text-slate-800">Chave primária</p>
                  <p className="text-[11px] leading-snug text-slate-600">Toda tabela tem uma coluna que nunca se repete e identifica cada linha.</p>
                </div>
              </li>
            </ul>
            <div className="mt-3">
              <Hint>{TIPS[step - 1]}</Hint>
            </div>
          </Card>

          <Card>
            <SectionTitle icon={<AlertTriangle size={18} />} title="Por que normalizar?" hint="O problema da planilha bagunçada" />
            <ul className="space-y-2 text-[11px] leading-snug text-slate-600">
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" aria-hidden="true" />
                <span>
                  <strong className="text-slate-800">Inconsistência:</strong> a cidade de Ana aparece em 2 linhas. Se ela
                  se mudar, será preciso atualizar as duas — e esquecer uma cria dados contraditórios.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                <span>
                  <strong className="text-slate-800">Desperdício:</strong> o nome “Ana Souza” e seu telefone se repetem
                  linha após linha.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" aria-hidden="true" />
                <span>
                  <strong className="text-slate-800">Consultas difíceis:</strong> para saber quantos telefones Ana tem, é
                  preciso “quebrar” o texto da célula.
                </span>
              </li>
            </ul>
          </Card>

          <Card>
            <SectionTitle icon={<Trophy size={18} />} title="Como pontuar" hint="20 + 20 + 20 + 40 = 100 pontos" />
            <ul className="space-y-1.5 text-[11px] font-semibold text-slate-600">
              <li className="flex items-center justify-between gap-2">
                <span>Encontrar as 5 células multivaloradas</span>
                <span className="chip bg-slate-100 text-slate-700">20</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Criar as 3 tabelas com PK</span>
                <span className="chip bg-slate-100 text-slate-700">20</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Distribuir os 20 valores</span>
                <span className="chip bg-slate-100 text-slate-700">20</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Validar a normalização</span>
                <span className="chip bg-slate-100 text-slate-700">40</span>
              </li>
            </ul>
            <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-500">
              <Sparkles size={12} aria-hidden="true" /> Cada etapa libera a próxima.
            </p>
          </Card>
        </div>
      </div>

      {step4Done ? (
        <div className="mt-4">
          <NormalizedResult />
        </div>
      ) : null}
    </Layout>
  )
}

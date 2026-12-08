import { useState } from 'react'
import { ArrowRight, Check, GripVertical, KeyRound, MoveRight, RotateCcw, X } from 'lucide-react'
import { Card, Feedback, GhostButton, Hint, PrimaryButton, Progress, SectionTitle } from './components/ui'
import {
  CHIP_KIND_LABEL,
  CHIP_REASON,
  ORDERED_CHIPS,
  ROLE_INFO,
  ROLE_ORDER,
  type Chip,
  type TableForm,
  type TableId,
} from './data'

type Props = {
  forms: TableForm[]
  placement: Record<string, TableId>
  selected: string | null
  checked: boolean
  done: boolean
  onSelect: (id: string | null) => void
  onPlace: (chipId: string, table: TableId) => void
  onRemove: (chipId: string) => void
  onReset: () => void
  onCheck: () => void
  onNext: () => void
}

export function StepDistribute({
  forms,
  placement,
  selected,
  checked,
  done,
  onSelect,
  onPlace,
  onRemove,
  onReset,
  onCheck,
  onNext,
}: Props) {
  const [over, setOver] = useState<TableId | null>(null)
  const remaining = ORDERED_CHIPS.filter((chip) => !placement[chip.id])
  const placedCount = ORDERED_CHIPS.length - remaining.length
  const wrongChips = ORDERED_CHIPS.filter((chip) => placement[chip.id] && placement[chip.id] !== chip.table)
  const allPlaced = remaining.length === 0

  const zoneName = (role: TableId) => {
    const match = forms.find((item) => {
      const value = item.name.trim().toLowerCase()
      if (role === 'alunos') return /alun/.test(value)
      if (role === 'telefones') return /telefone|fone|contato/.test(value)
      return /curso|matric/.test(value)
    })
    return match?.name.trim() || ROLE_INFO[role].label
  }

  const chipsIn = (role: TableId): Chip[] => ORDERED_CHIPS.filter((chip) => placement[chip.id] === role)

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <SectionTitle
          icon={<MoveRight size={18} />}
          title="Etapa 3 · Distribua os valores"
          hint="Arraste ou clique para levar cada valor até a tabela certa"
        />
        <span className="chip bg-slate-100 text-slate-700">
          {placedCount}/{ORDERED_CHIPS.length} distribuídos
        </span>
      </div>

      <p className="text-sm leading-relaxed text-slate-600">
        Os valores únicos da planilha foram separados abaixo. Coloque cada um na tabela onde ele passa a ter uma linha
        própria: nomes e cidades ficam com o aluno; cada telefone e cada curso ganha a sua linha, ligado ao aluno pelo
        <strong className="text-slate-800"> id_aluno</strong>.
      </p>

      <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-black uppercase tracking-wide text-slate-600">Valores soltos da planilha</p>
          <span className="chip bg-white text-slate-600">{remaining.length} restantes</span>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {remaining.map((chip) => (
            <button
              key={chip.id}
              type="button"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', chip.id)
                event.dataTransfer.effectAllowed = 'move'
              }}
              onClick={() => onSelect(selected === chip.id ? null : chip.id)}
              aria-pressed={selected === chip.id}
              aria-label={`Selecionar o valor ${chip.label}`}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                selected === chip.id
                  ? 'border-brand-500 bg-brand-600 text-white shadow-lift'
                  : 'border-slate-300 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-sm'
              }`}
            >
              <GripVertical size={11} aria-hidden="true" className="opacity-60" />
              {chip.label}
            </button>
          ))}
          {remaining.length === 0 ? (
            <p className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
              <Check size={14} aria-hidden="true" /> Todos os valores foram distribuídos.
            </p>
          ) : null}
        </div>

        <p className="mt-2 text-[11px] text-slate-500">
          Clique em um valor e depois na tabela de destino — ou arraste o valor até ela. Para voltar um valor, clique nele
          dentro da tabela.
        </p>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {ROLE_ORDER.map((role) => {
          const chips = chipsIn(role)
          const isOver = over === role
          return (
            <div
              key={role}
              role="button"
              tabIndex={0}
              aria-label={`Tabela ${zoneName(role)}: colocar o valor selecionado`}
              onClick={() => {
                if (selected) onPlace(selected, role)
              }}
              onKeyDown={(event) => {
                if ((event.key === 'Enter' || event.key === ' ') && selected) {
                  event.preventDefault()
                  onPlace(selected, role)
                }
              }}
              onDragOver={(event) => {
                event.preventDefault()
                setOver(role)
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(event) => {
                event.preventDefault()
                setOver(null)
                const chipId = event.dataTransfer.getData('text/plain')
                if (chipId) onPlace(chipId, role)
              }}
              className={`rounded-2xl border-2 border-dashed p-2.5 transition ${
                isOver
                  ? 'border-brand-500 bg-brand-50'
                  : selected
                    ? 'border-brand-300 bg-white hover:bg-brand-50/60'
                    : 'border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-black text-slate-800">{zoneName(role)}</p>
                <span className="chip shrink-0 border border-amber-200 bg-amber-50 text-[10px] text-amber-800">
                  <KeyRound size={10} aria-hidden="true" /> {ROLE_INFO[role].pk}
                </span>
              </div>

              <div className="mt-2 flex min-h-[96px] flex-wrap content-start gap-1.5">
                {chips.length === 0 ? (
                  <p className="text-[11px] font-semibold text-slate-400">
                    {selected ? 'Clique aqui para colocar o valor selecionado.' : 'Solte valores aqui.'}
                  </p>
                ) : (
                  chips.map((chip) => {
                    const wrong = checked && placement[chip.id] !== chip.table
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onRemove(chip.id)
                        }}
                        aria-label={`Remover ${chip.label} da tabela ${zoneName(role)}`}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition hover:opacity-80 ${
                          wrong
                            ? 'animate-shake border-rose-300 bg-rose-50 text-rose-800'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {chip.label}
                        <X size={10} aria-hidden="true" className="opacity-60" />
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-3">
        <Progress value={placedCount} max={ORDERED_CHIPS.length} label="Valores distribuídos" />
      </div>

      <div className="mt-3">
        {done ? (
          <Feedback status="correct" title="Distribuição correta!">
            Cada nome e cidade ficou com o aluno; cada telefone e cada curso ganhou uma linha própria, sempre ligado ao
            aluno pelo id_aluno. Agora nenhuma célula guarda mais de um valor.
          </Feedback>
        ) : checked && !allPlaced ? (
          <Feedback status="info" title="Ainda faltam valores">
            Faltam {remaining.length} valores na bandeja. Distribua todos para conferir a classificação.
          </Feedback>
        ) : checked && wrongChips.length > 0 ? (
          <Feedback status="wrong" title={`${wrongChips.length} valor(es) na tabela errada`}>
            {wrongChips
              .slice(0, 3)
              .map((chip) => `“${chip.label}” é ${CHIP_KIND_LABEL[chip.kind]}. ${CHIP_REASON[chip.kind]}`)
              .join(' ')}
            {wrongChips.length > 3 ? ` Há mais ${wrongChips.length - 3} valor(es) fora do lugar.` : ''}
          </Feedback>
        ) : (
          <Hint>
            Dica: telefone e curso são valores que se repetem para o mesmo aluno — por isso cada um precisa de uma linha
            própria. Nome e cidade aparecem uma única vez por aluno.
          </Hint>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PrimaryButton onClick={onCheck} disabled={done || placedCount === 0}>
          <Check size={15} aria-hidden="true" /> Conferir distribuição
        </PrimaryButton>
        <GhostButton onClick={onReset} disabled={placedCount === 0 || done}>
          <RotateCcw size={15} aria-hidden="true" /> Recolher valores
        </GhostButton>
        <PrimaryButton onClick={onNext} disabled={!done} className="bg-slate-900 hover:bg-slate-800">
          Validar normalização <ArrowRight size={16} aria-hidden="true" />
        </PrimaryButton>
        {done ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
            <Check size={14} aria-hidden="true" /> +20 pontos
          </span>
        ) : null}
      </div>
    </Card>
  )
}

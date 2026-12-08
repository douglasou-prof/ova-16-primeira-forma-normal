import { ArrowRight, Check, ScanSearch, Scissors } from 'lucide-react'
import { Card, Feedback, Hint, PrimaryButton, Progress, SectionTitle } from './components/ui'
import { Spreadsheet } from './Spreadsheet'
import { MULTIVALUE_CELLS } from './data'

type Action = { key: string; ok: boolean; already?: boolean } | null

type Props = {
  found: string[]
  lastAction: Action
  wrongKey: string | null
  onMark: (key: string) => void
  done: boolean
  onNext: () => void
}

export function StepIdentify({ found, lastAction, wrongKey, onMark, done, onNext }: Props) {
  const total = MULTIVALUE_CELLS.length
  const cell = lastAction ? MULTIVALUE_CELLS.find((item) => item.key === lastAction.key) : null
  const field = cell?.field === 'tel' ? 'telefones' : 'cursos'

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <SectionTitle
          icon={<ScanSearch size={18} />}
          title="Etapa 1 · Encontre as células multivaloradas"
          hint="Na 1FN cada célula deve guardar um único valor (atômico)"
        />
        <span className="chip bg-amber-50 text-amber-800">
          <Scissors size={13} aria-hidden="true" /> {found.length}/{total} encontradas
        </span>
      </div>

      <p className="text-sm leading-relaxed text-slate-600">
        Esta é a planilha <strong className="text-slate-800">Alunos</strong> do setor de secretaria do IFPR. Ela guarda
        mais de uma informação na mesma célula e repete o nome do aluno em várias linhas. Clique em todas as células que
        guardam <strong className="text-slate-800">mais de um valor</strong>.
      </p>

      <div className="mt-3">
        <Spreadsheet interactive found={found} wrongKey={wrongKey} onMark={onMark} />
      </div>

      <div className="mt-3">
        <Progress value={found.length} max={total} label="Células multivaloradas encontradas" />
      </div>

      <div className="mt-3">
        {done ? (
          <Feedback status="correct" title="Etapa concluída: 5 células encontradas!">
            Cada célula marcada guarda dois valores no mesmo campo — por exemplo, dois telefones ou dois cursos. Isso
            viola a 1FN porque impede filtrar, comparar e atualizar um valor de cada vez. Repare também nos grupos
            repetidos: <strong>Ana Souza</strong> aparece em 2 linhas, o telefone (44) 98888-2222 aparece 2 vezes e o
            curso Redes também se repete.
          </Feedback>
        ) : lastAction && lastAction.ok ? (
          <Feedback status="correct" title={lastAction.already ? 'Essa célula você já marcou' : 'Boa! Célula multivalorada'}>
            {cell
              ? `A célula de ${field} da linha ${cell.rowId} guarda ${cell.values.length} valores: ${cell.values.join(' e ')}. Na 1FN, cada célula deve ter um único valor atômico.`
              : 'Célula marcada como multivalorada.'}
          </Feedback>
        ) : lastAction ? (
          <Feedback status="wrong" title="Aqui há só um valor">
            Essa célula já está atômica: guarda uma única informação e não viola a 1FN. Procure células com dois valores
            separados, como dois telefones ou dois cursos na mesma célula.
          </Feedback>
        ) : (
          <Hint>
            Dica: passe os olhos pela coluna Telefones e pela coluna Cursos. Células com dois valores são as que precisam
            ser separadas na 1FN.
          </Hint>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PrimaryButton onClick={onNext} disabled={!done}>
          Criar tabelas normalizadas <ArrowRight size={16} aria-hidden="true" />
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

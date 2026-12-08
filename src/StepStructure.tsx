import { ArrowRight, Check, KeyRound, Table2, TriangleAlert } from 'lucide-react'
import { Card, Feedback, Hint, PrimaryButton, SectionTitle } from './components/ui'
import { PK_OPTIONS, ROLE_INFO, type StructureResult, type TableForm } from './data'

const MODEL_HINTS = [
  'Guarda o nome e a cidade, que aparecem uma vez por aluno.',
  'Guarda os telefones, que podem ser vários para o mesmo aluno.',
  'Guarda os cursos, que também podem ser vários para o mesmo aluno.',
]

type Props = {
  forms: TableForm[]
  results: StructureResult[]
  checked: boolean
  done: boolean
  onChange: (index: number, patch: Partial<TableForm>) => void
  onCheck: () => void
  onNext: () => void
}

export function StepStructure({ forms, results, checked, done, onChange, onCheck, onNext }: Props) {
  const errors = results.filter((result) => !result.ok)

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <SectionTitle
          icon={<Table2 size={18} />}
          title="Etapa 2 · Crie as tabelas normalizadas"
          hint="Um assunto por tabela, com nome e chave primária"
        />
        <span className="chip bg-brand-50 text-brand-700">
          <KeyRound size={13} aria-hidden="true" /> 3 tabelas
        </span>
      </div>

      <p className="text-sm leading-relaxed text-slate-600">
        Divida a planilha em três tabelas: uma para os dados do aluno, uma para os telefones e uma para os cursos. Para
        cada uma, dê um nome que indique o conteúdo e escolha a <strong className="text-slate-800">chave primária</strong>{' '}
        — a coluna que nunca se repete e identifica cada linha.
      </p>

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {forms.map((form, index) => {
          const result = results[index]
          const showMessage = form.name.trim().length > 0 || form.pk.length > 0
          const preview = result.role
            ? ROLE_INFO[result.role].columns.filter((column) => !column.includes('(PK)'))
            : []
          return (
            <div
              key={index}
              className={`rounded-2xl border p-3 transition ${
                result.ok ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-wide text-slate-400">Modelo {index + 1}</p>
                {result.ok ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-700">
                    <Check size={12} aria-hidden="true" /> ok
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{MODEL_HINTS[index]}</p>

              <label htmlFor={`table-name-${index}`} className="mt-2 block text-[11px] font-bold text-slate-700">
                Nome da tabela
              </label>
              <input
                id={`table-name-${index}`}
                list={`table-suggestions-${index}`}
                value={form.name}
                onChange={(event) => onChange(index, { name: event.target.value })}
                placeholder="ex.: Alunos"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-bold text-slate-800 placeholder:font-normal placeholder:text-slate-400"
              />
              <datalist id={`table-suggestions-${index}`}>
                <option value="Alunos" />
                <option value="Telefones" />
                <option value="Cursos" />
              </datalist>

              <label htmlFor={`table-pk-${index}`} className="mt-2 block text-[11px] font-bold text-slate-700">
                Chave primária
              </label>
              <select
                id={`table-pk-${index}`}
                value={form.pk}
                onChange={(event) => onChange(index, { pk: event.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-bold text-slate-800"
              >
                <option value="">Escolha uma coluna…</option>
                {PK_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              {preview.length > 0 ? (
                <p className="mt-2 rounded-lg bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-500">
                  Outras colunas: {preview.join(' · ')}
                </p>
              ) : null}

              {showMessage && !result.ok ? (
                <p className="mt-2 text-[11px] font-semibold leading-snug text-rose-700">{result.message}</p>
              ) : null}
              {result.ok ? (
                <p className="mt-2 text-[11px] font-semibold leading-snug text-emerald-700">{result.message}</p>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="mt-3">
        {done ? (
          <Feedback status="correct" title="Estrutura validada!">
            Cada tabela tem um assunto, um nome claro e uma chave primária que nunca se repete:{' '}
            <strong>id_aluno</strong>, <strong>id_telefone</strong> e <strong>id_curso</strong>. As tabelas Telefones e
            Cursos ainda precisam guardar o <strong>id_aluno</strong> para saber a quem cada linha pertence.
          </Feedback>
        ) : checked && errors.length > 0 ? (
          <Feedback status="wrong" title="Ainda falta ajustar">
            {errors
              .slice(0, 2)
              .map((error) => error.message)
              .join(' ')}{' '}
            {errors.length > 2 ? `Há mais ${errors.length - 2} ajuste(s).` : ''}
          </Feedback>
        ) : (
          <Hint>
            Chave primária não pode se repetir: o nome “Ana Souza” aparece em 2 linhas, então nome não serve como PK da
            tabela Alunos. Um id numerado é a escolha mais segura.
          </Hint>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PrimaryButton onClick={onCheck} disabled={done}>
          <TriangleAlert size={15} aria-hidden="true" /> Conferir estrutura
        </PrimaryButton>
        <PrimaryButton onClick={onNext} disabled={!done} className="bg-slate-900 hover:bg-slate-800">
          Distribuir os valores <ArrowRight size={16} aria-hidden="true" />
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

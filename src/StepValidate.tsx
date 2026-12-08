import { ArrowLeft, Check, Circle, KeyRound, Link2, ListChecks, PartyPopper, ShieldCheck, X } from 'lucide-react'
import { Card, Feedback, GhostButton, PrimaryButton, RestartButton, SectionTitle } from './components/ui'
import { NORMALIZED, RAW_ROWS } from './data'

type Props = {
  structureOk: boolean
  distributionOk: boolean
  checked: boolean
  done: boolean
  onValidate: () => void
  onRestart: () => void
  goToStep: (step: number) => void
}

export function StepValidate({ structureOk, distributionOk, checked, done, onValidate, onRestart, goToStep }: Props) {
  const checks = [
    {
      id: 'atomico',
      label: 'Sem grupos repetidos nem células multivaloradas',
      detail: `Cada célula guarda um único valor: ${NORMALIZED.alunos.length} alunos, ${NORMALIZED.telefones.length} telefones e ${NORMALIZED.cursos.length} cursos, cada um em sua linha.`,
      ok: distributionOk,
      fixStep: 3,
      fixLabel: 'Voltar à etapa 3',
    },
    {
      id: 'pk',
      label: 'Chave primária em cada tabela',
      detail: 'Alunos.id_aluno · Telefones.id_telefone · Cursos.id_curso — nenhuma delas se repete.',
      ok: structureOk,
      fixStep: 2,
      fixLabel: 'Voltar à etapa 2',
    },
    {
      id: 'vinculo',
      label: 'Tabelas ligadas por ID',
      detail: `Telefones.id_aluno → Alunos.id_aluno (${NORMALIZED.telefones.length} vínculos) e Cursos.id_aluno → Alunos.id_aluno (${NORMALIZED.cursos.length} vínculos).`,
      ok: structureOk && distributionOk,
      fixStep: 3,
      fixLabel: 'Voltar à etapa 3',
    },
  ]

  const failed = checks.filter((check) => !check.ok)

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <SectionTitle
          icon={<ListChecks size={18} />}
          title="Etapa 4 · Valide a normalização"
          hint="Confira se a planilha agora cumpre a Primeira Forma Normal"
        />
        <span className="chip bg-emerald-50 text-emerald-800">
          <ShieldCheck size={13} aria-hidden="true" /> Validação automática
        </span>
      </div>

      <p className="text-sm leading-relaxed text-slate-600">
        Hora de conferir o resultado. A validação verifica três coisas: nenhuma célula com mais de um valor, chave
        primária em todas as tabelas e vínculo entre as tabelas por <strong className="text-slate-800">id_aluno</strong>.
      </p>

      <ul className="mt-3 space-y-2">
        {checks.map((check) => {
          const status = !checked ? 'pending' : check.ok ? 'ok' : 'fail'
          return (
            <li
              key={check.id}
              className={`flex items-start gap-2 rounded-xl border p-2.5 ${
                status === 'ok'
                  ? 'border-emerald-200 bg-emerald-50'
                  : status === 'fail'
                    ? 'border-rose-200 bg-rose-50'
                    : 'border-slate-200 bg-slate-50'
              }`}
            >
              <span
                className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                  status === 'ok'
                    ? 'bg-emerald-600 text-white'
                    : status === 'fail'
                      ? 'bg-rose-600 text-white'
                      : 'bg-white text-slate-400 ring-1 ring-slate-300'
                }`}
              >
                {status === 'ok' ? (
                  <Check size={14} aria-hidden="true" />
                ) : status === 'fail' ? (
                  <X size={14} aria-hidden="true" />
                ) : (
                  <Circle size={10} aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-slate-800">{check.label}</p>
                <p className="text-[11px] leading-snug text-slate-600">{check.detail}</p>
              </div>
              <span
                className={`chip shrink-0 text-[10px] ${
                  status === 'ok'
                    ? 'bg-emerald-100 text-emerald-800'
                    : status === 'fail'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-white text-slate-500'
                }`}
              >
                {status === 'ok' ? 'ok' : status === 'fail' ? 'falhou' : 'pendente'}
              </span>
            </li>
          )
        })}
      </ul>

      <div className="mt-3">
        {done ? (
          <Feedback status="correct" title="Planilha normalizada! +40 pontos">
            As três verificações passaram: nenhuma célula guarda dois valores, todas as tabelas têm chave primária e os
            telefones e cursos se ligam aos alunos pelo id_aluno. A planilha agora está na 1FN.
          </Feedback>
        ) : checked && failed.length > 0 ? (
          <Feedback status="wrong" title="Ainda há pendências">
            {failed[0].label}: {failed[0].detail} Ajuste a etapa indicada e valide de novo.
          </Feedback>
        ) : (
          <Feedback status="info" title="Tudo pronto para validar">
            Clique em “Validar normalização” para conferir as três regras de uma vez.
          </Feedback>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PrimaryButton onClick={onValidate} disabled={done}>
          <ShieldCheck size={16} aria-hidden="true" /> Validar normalização
        </PrimaryButton>
        <RestartButton onClick={onRestart} />
        {done ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
            <PartyPopper size={14} aria-hidden="true" /> Desafio concluído
          </span>
        ) : null}
      </div>

      {checked && failed.length > 0 ? (
        <div className="mt-2">
          <GhostButton onClick={() => goToStep(failed[0].fixStep)} className="px-3 py-1.5 text-xs">
            <ArrowLeft size={13} aria-hidden="true" /> {failed[0].fixLabel}
          </GhostButton>
        </div>
      ) : null}
    </Card>
  )
}

type Column = { key: string; label: string; pk?: boolean; fk?: boolean }

function NormalizedTable({
  title,
  subtitle,
  columns,
  rows,
}: {
  title: string
  subtitle: string
  columns: Column[]
  rows: Array<Record<string, string | number>>
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 bg-slate-100 px-3 py-2">
        <div>
          <p className="text-sm font-black text-slate-900">{title}</p>
          <p className="text-[10px] font-semibold text-slate-500">{subtitle}</p>
        </div>
        <span className="chip shrink-0 bg-white text-[10px] text-slate-600">{rows.length} linhas</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <caption className="sr-only">{`Tabela ${title} normalizada`}</caption>
          <thead>
            <tr className="bg-slate-50 text-left text-slate-500">
              {columns.map((column) => (
                <th key={column.key} scope="col" className="whitespace-nowrap px-2 py-1.5 font-bold">
                  <span className="inline-flex items-center gap-1">
                    {column.pk ? (
                      <KeyRound size={11} className="text-amber-600" aria-hidden="true" />
                    ) : column.fk ? (
                      <Link2 size={11} className="text-sky-600" aria-hidden="true" />
                    ) : null}
                    {column.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-t border-slate-100">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`whitespace-nowrap px-2 py-1 ${
                      column.pk ? 'font-black text-amber-800' : column.fk ? 'font-bold text-sky-700' : 'text-slate-700'
                    }`}
                  >
                    {row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function NormalizedResult() {
  const alunoColumns: Column[] = [
    { key: 'id_aluno', label: 'id_aluno', pk: true },
    { key: 'nome', label: 'nome' },
    { key: 'cidade', label: 'cidade' },
  ]
  const telefoneColumns: Column[] = [
    { key: 'id_telefone', label: 'id_telefone', pk: true },
    { key: 'id_aluno', label: 'id_aluno', fk: true },
    { key: 'telefone', label: 'telefone' },
  ]
  const cursoColumns: Column[] = [
    { key: 'id_curso', label: 'id_curso', pk: true },
    { key: 'id_aluno', label: 'id_aluno', fk: true },
    { key: 'curso', label: 'curso' },
  ]

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <SectionTitle
          icon={<ShieldCheck size={18} />}
          title="Como ficou a planilha normalizada"
          hint="Três tabelas com chave primária e vínculo por id_aluno"
        />
        <span className="chip bg-amber-50 text-amber-800">
          <KeyRound size={12} aria-hidden="true" /> PK
        </span>
        <span className="chip bg-sky-50 text-sky-800">
          <Link2 size={12} aria-hidden="true" /> FK
        </span>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <NormalizedTable
          title="Alunos"
          subtitle="PK: id_aluno"
          columns={alunoColumns}
          rows={NORMALIZED.alunos as unknown as Array<Record<string, string | number>>}
        />
        <NormalizedTable
          title="Telefones"
          subtitle="PK: id_telefone · FK: id_aluno → Alunos"
          columns={telefoneColumns}
          rows={NORMALIZED.telefones as unknown as Array<Record<string, string | number>>}
        />
        <NormalizedTable
          title="Cursos"
          subtitle="PK: id_curso · FK: id_aluno → Alunos"
          columns={cursoColumns}
          rows={NORMALIZED.cursos as unknown as Array<Record<string, string | number>>}
        />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Antes</p>
          <p className="text-xs font-extrabold text-slate-800">
            {RAW_ROWS.length} linhas · 5 células multivaloradas · nomes repetidos
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50 px-3 py-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">Depois</p>
          <p className="text-xs font-extrabold text-emerald-900">
            {NORMALIZED.alunos.length + NORMALIZED.telefones.length + NORMALIZED.cursos.length} linhas em 3 tabelas
            ligadas por ID
          </p>
        </div>
        <div className="rounded-xl bg-amber-50 px-3 py-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700">Benefício</p>
          <p className="text-xs font-extrabold text-amber-900">Atualizar a cidade de Ana exige mudar 1 linha só</p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-600">
        <strong className="text-slate-800">Por que isso é 1FN?</strong> Todas as células agora têm um único valor
        atômico, não há grupos repetidos dentro da mesma linha e cada tabela tem uma chave primária. Os dados que se
        repetiam (telefones e cursos) saíram para tabelas próprias e se conectam a Alunos pelo id_aluno — o mesmo id
        aparece como chave primária em Alunos e como chave estrangeira nas outras tabelas.
      </p>
    </Card>
  )
}

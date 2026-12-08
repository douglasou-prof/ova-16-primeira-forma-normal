import { Scissors } from 'lucide-react'
import { RAW_ROWS } from './data'

type CellProps = {
  label: string
  marked?: boolean
  wrong?: boolean
  interactive?: boolean
  onClick?: () => void
  children: React.ReactNode
}

function Cell({ label, marked = false, wrong = false, interactive = false, onClick, children }: CellProps) {
  const content = (
    <>
      <span className="block">{children}</span>
      {marked ? (
        <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-amber-800">
          <Scissors size={10} aria-hidden="true" /> multivalorada
        </span>
      ) : null}
    </>
  )

  if (!interactive) {
    return <div className={`rounded-lg px-2 py-1.5 ${marked ? 'bg-amber-50 ring-1 ring-amber-300' : ''}`}>{content}</div>
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={marked}
      aria-label={`${label}${marked ? ' (marcada como multivalorada)' : ''}`}
      className={`w-full rounded-lg border px-2 py-1.5 text-left transition ${
        wrong
          ? 'animate-shake border-rose-400 bg-rose-50'
          : marked
            ? 'border-amber-400 bg-amber-50 ring-2 ring-amber-300'
            : 'border-transparent hover:border-brand-300 hover:bg-brand-50/70'
      }`}
    >
      {content}
    </button>
  )
}

function ValuePills({ values }: { values: string[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {values.map((value) => (
        <span
          key={value}
          className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-700"
        >
          {value}
        </span>
      ))}
    </span>
  )
}

type Props = {
  interactive?: boolean
  found?: string[]
  wrongKey?: string | null
  onMark?: (key: string) => void
  caption?: string
}

export function Spreadsheet({ interactive = false, found = [], wrongKey = null, onMark, caption }: Props) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200">
      <table className="w-full min-w-[600px] border-collapse text-xs">
        <caption className="sr-only">{caption ?? 'Planilha Alunos com dados repetidos e multivalorados'}</caption>
        <thead>
          <tr className="bg-slate-100 text-left text-[10px] uppercase tracking-wide text-slate-500">
            <th scope="col" className="w-8 px-2 py-2 font-black">#</th>
            <th scope="col" className="px-2 py-2 font-black">Aluno</th>
            <th scope="col" className="px-2 py-2 font-black">Telefones</th>
            <th scope="col" className="px-2 py-2 font-black">Cursos</th>
            <th scope="col" className="px-2 py-2 font-black">Cidade</th>
          </tr>
        </thead>
        <tbody>
          {RAW_ROWS.map((row) => {
            const telKey = `r${row.id}-tel`
            const cursoKey = `r${row.id}-curso`
            return (
              <tr key={row.id} className="border-t border-slate-200 align-top">
                <td className="px-2 py-2 text-[11px] font-black text-slate-400">{row.id}</td>
                <td className="p-1">
                  <Cell
                    interactive={interactive}
                    label={`Linha ${row.id}, aluno ${row.aluno}`}
                    onClick={onMark ? () => onMark(`r${row.id}-aluno`) : undefined}
                    wrong={wrongKey === `r${row.id}-aluno`}
                  >
                    <span className="font-bold text-slate-800">{row.aluno}</span>
                  </Cell>
                </td>
                <td className="p-1">
                  <Cell
                    interactive={interactive}
                    label={`Linha ${row.id}, telefones: ${row.telefones.join(', ')}`}
                    marked={found.includes(telKey)}
                    wrong={wrongKey === telKey}
                    onClick={onMark ? () => onMark(telKey) : undefined}
                  >
                    <ValuePills values={row.telefones} />
                  </Cell>
                </td>
                <td className="p-1">
                  <Cell
                    interactive={interactive}
                    label={`Linha ${row.id}, cursos: ${row.cursos.join(', ')}`}
                    marked={found.includes(cursoKey)}
                    wrong={wrongKey === cursoKey}
                    onClick={onMark ? () => onMark(cursoKey) : undefined}
                  >
                    <ValuePills values={row.cursos} />
                  </Cell>
                </td>
                <td className="p-1">
                  <Cell
                    interactive={interactive}
                    label={`Linha ${row.id}, cidade ${row.cidade}`}
                    onClick={onMark ? () => onMark(`r${row.id}-cidade`) : undefined}
                    wrong={wrongKey === `r${row.id}-cidade`}
                  >
                    <span className="text-slate-600">{row.cidade}</span>
                  </Cell>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

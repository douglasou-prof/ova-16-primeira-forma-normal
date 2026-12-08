export type RawRow = {
  id: number
  aluno: string
  telefones: string[]
  cursos: string[]
  cidade: string
}

export const RAW_ROWS: RawRow[] = [
  {
    id: 1,
    aluno: 'Ana Souza',
    telefones: ['(44) 99999-1111', '(44) 98888-2222'],
    cursos: ['Informática', 'Redes'],
    cidade: 'Assis Chateaubriand',
  },
  { id: 2, aluno: 'Bruno Lima', telefones: ['(44) 97777-3333'], cursos: ['Informática'], cidade: 'Toledo' },
  {
    id: 3,
    aluno: 'Ana Souza',
    telefones: ['(44) 98888-2222'],
    cursos: ['Redes', 'Manutenção'],
    cidade: 'Assis Chateaubriand',
  },
  {
    id: 4,
    aluno: 'Carla Dias',
    telefones: ['(44) 96666-4444', '(44) 95555-5555'],
    cursos: ['Informática'],
    cidade: 'Cascavel',
  },
  {
    id: 5,
    aluno: 'Diego Alves',
    telefones: ['(44) 94444-6666'],
    cursos: ['Redes', 'Manutenção'],
    cidade: 'Assis Chateaubriand',
  },
]

export type TableId = 'alunos' | 'telefones' | 'cursos'

export type ChipKind = 'nome' | 'cidade' | 'telefone' | 'curso'

export type Chip = {
  id: string
  kind: ChipKind
  label: string
  table: TableId
  rowId: number
}

const slug = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

function buildChips(): Chip[] {
  const chips: Chip[] = []
  const seen = new Set<string>()
  const push = (chip: Chip) => {
    if (seen.has(chip.id)) return
    seen.add(chip.id)
    chips.push(chip)
  }

  RAW_ROWS.forEach((row) =>
    push({ id: `nome-${slug(row.aluno)}`, kind: 'nome', label: row.aluno, table: 'alunos', rowId: row.id }),
  )
  RAW_ROWS.forEach((row) =>
    push({ id: `cidade-${slug(row.cidade)}`, kind: 'cidade', label: row.cidade, table: 'alunos', rowId: row.id }),
  )
  RAW_ROWS.forEach((row) =>
    row.telefones.forEach((telefone) =>
      push({ id: `tel-${slug(telefone)}`, kind: 'telefone', label: telefone, table: 'telefones', rowId: row.id }),
    ),
  )
  RAW_ROWS.forEach((row) =>
    row.cursos.forEach((curso) =>
      push({
        id: `curso-${slug(row.aluno)}-${slug(curso)}`,
        kind: 'curso',
        label: `${row.aluno} · ${curso}`,
        table: 'cursos',
        rowId: row.id,
      }),
    ),
  )

  return chips
}

export const CHIPS = buildChips()

const CHIP_ORDER = [
  'tel-44-98888-2222',
  'nome-ana-souza',
  'curso-bruno-lima-informatica',
  'cidade-assis-chateaubriand',
  'tel-44-97777-3333',
  'nome-carla-dias',
  'curso-ana-souza-redes',
  'tel-44-96666-4444',
  'cidade-toledo',
  'curso-diego-alves-redes',
  'tel-44-99999-1111',
  'nome-bruno-lima',
  'curso-ana-souza-informatica',
  'cidade-cascavel',
  'tel-44-95555-5555',
  'nome-diego-alves',
  'curso-ana-souza-manutencao',
  'tel-44-94444-6666',
  'curso-carla-dias-informatica',
  'curso-diego-alves-manutencao',
]

export const ORDERED_CHIPS: Chip[] = [
  ...CHIP_ORDER.map((id) => CHIPS.find((chip) => chip.id === id)).filter((chip): chip is Chip => Boolean(chip)),
  ...CHIPS.filter((chip) => !CHIP_ORDER.includes(chip.id)),
]

export type CellRef = {
  key: string
  rowId: number
  field: 'tel' | 'curso'
  values: string[]
}

export const MULTIVALUE_CELLS: CellRef[] = RAW_ROWS.flatMap((row) => [
  ...(row.telefones.length > 1
    ? [{ key: `r${row.id}-tel`, rowId: row.id, field: 'tel' as const, values: row.telefones }]
    : []),
  ...(row.cursos.length > 1
    ? [{ key: `r${row.id}-curso`, rowId: row.id, field: 'curso' as const, values: row.cursos }]
    : []),
])

export function cellValues(rowId: number, field: 'tel' | 'curso'): string[] {
  const row = RAW_ROWS.find((item) => item.id === rowId)
  if (!row) return []
  return field === 'tel' ? row.telefones : row.cursos
}

export type AlunoRow = { id_aluno: number; nome: string; cidade: string }
export type TelefoneRow = { id_telefone: number; id_aluno: number; telefone: string }
export type CursoRow = { id_curso: number; id_aluno: number; curso: string }

function buildNormalized() {
  const alunos: AlunoRow[] = []
  const alunoIds = new Map<string, number>()

  RAW_ROWS.forEach((row) => {
    if (alunoIds.has(row.aluno)) return
    const id = alunos.length + 1
    alunoIds.set(row.aluno, id)
    alunos.push({ id_aluno: id, nome: row.aluno, cidade: row.cidade })
  })

  const telefones: TelefoneRow[] = []
  const seenPhones = new Set<string>()
  RAW_ROWS.forEach((row) => {
    row.telefones.forEach((telefone) => {
      if (seenPhones.has(telefone)) return
      seenPhones.add(telefone)
      telefones.push({
        id_telefone: telefones.length + 1,
        id_aluno: alunoIds.get(row.aluno) ?? 0,
        telefone,
      })
    })
  })

  const cursos: CursoRow[] = []
  const seenCourses = new Set<string>()
  RAW_ROWS.forEach((row) => {
    row.cursos.forEach((curso) => {
      const key = `${row.aluno}|${curso}`
      if (seenCourses.has(key)) return
      seenCourses.add(key)
      cursos.push({
        id_curso: cursos.length + 1,
        id_aluno: alunoIds.get(row.aluno) ?? 0,
        curso,
      })
    })
  })

  return { alunos, telefones, cursos }
}

export const NORMALIZED = buildNormalized()

export type Role = TableId

export const ROLE_INFO: Record<Role, { label: string; pk: string; description: string; columns: string[] }> = {
  alunos: {
    label: 'Alunos',
    pk: 'id_aluno',
    description: 'Dados do aluno (nome e cidade)',
    columns: ['id_aluno (PK)', 'nome', 'cidade'],
  },
  telefones: {
    label: 'Telefones',
    pk: 'id_telefone',
    description: 'Um telefone por linha',
    columns: ['id_telefone (PK)', 'id_aluno (FK)', 'telefone'],
  },
  cursos: {
    label: 'Cursos',
    pk: 'id_curso',
    description: 'Um curso por aluno por linha',
    columns: ['id_curso (PK)', 'id_aluno (FK)', 'curso'],
  },
}

export const ROLE_ORDER: Role[] = ['alunos', 'telefones', 'cursos']

export const PK_OPTIONS = ['id_aluno', 'id_telefone', 'id_curso', 'nome', 'telefone', 'curso']

export const PK_FEEDBACK: Record<Role, Record<string, string>> = {
  alunos: {
    nome: 'O nome se repete: "Ana Souza" aparece em 2 linhas. A chave primária precisa ser única.',
    cidade: 'A cidade se repete (Assis Chateaubriand aparece em 3 alunos) e não identifica ninguém.',
    telefone: 'Telefone não identifica o aluno — e um aluno pode ter vários telefones.',
    id_telefone: 'id_telefone é a chave da tabela Telefones.',
    id_curso: 'id_curso é a chave da tabela Cursos.',
  },
  telefones: {
    id_aluno: 'Um aluno pode ter vários telefones, então id_aluno se repetiria na tabela Telefones.',
    telefone: 'O telefone poderia identificar a linha, mas é longo e pode mudar. O ideal é um id próprio.',
    nome: 'Nome de aluno não pertence a esta tabela e se repetiria a cada telefone.',
    curso: 'Curso não pertence à tabela Telefones.',
    id_curso: 'id_curso é a chave da tabela Cursos.',
  },
  cursos: {
    id_aluno: 'Um aluno pode ter vários cursos, então id_aluno se repetiria na tabela Cursos.',
    curso: 'O curso "Informática" aparece para vários alunos — não é único.',
    telefone: 'Telefone não pertence à tabela Cursos.',
    nome: 'Nome de aluno não pertence a esta tabela.',
    id_telefone: 'id_telefone é a chave da tabela Telefones.',
  },
}

export function inferRole(name: string): Role | null {
  const value = name.trim()
  if (!value) return null
  if (/alun/i.test(value)) return 'alunos'
  if (/telefone|fone|contato/i.test(value)) return 'telefones'
  if (/curso|matric/i.test(value)) return 'cursos'
  return null
}

export type TableForm = { name: string; pk: string }

export type StructureResult = {
  role: Role | null
  pkOk: boolean
  ok: boolean
  message: string
}

export function validateStructure(forms: TableForm[]): { results: StructureResult[]; ok: boolean } {
  const roles = forms.map((form) => inferRole(form.name))
  const duplicates = new Set<Role>()
  roles.forEach((role, index) => {
    if (role && roles.indexOf(role) !== index) duplicates.add(role)
  })

  const results = forms.map((form, index): StructureResult => {
    const role = roles[index]
    if (!form.name.trim()) {
      return { role: null, pkOk: false, ok: false, message: 'Dê um nome à tabela (ex.: Alunos, Telefones ou Cursos).' }
    }
    if (!role) {
      return {
        role: null,
        pkOk: false,
        ok: false,
        message: 'O nome precisa indicar o conteúdo: Alunos, Telefones ou Cursos.',
      }
    }
    if (duplicates.has(role)) {
      return { role, pkOk: false, ok: false, message: `Já existe outra tabela para ${ROLE_INFO[role].label}.` }
    }
    if (!form.pk) {
      return { role, pkOk: false, ok: false, message: `Escolha a chave primária de ${ROLE_INFO[role].label}.` }
    }
    if (form.pk !== ROLE_INFO[role].pk) {
      return {
        role,
        pkOk: false,
        ok: false,
        message: PK_FEEDBACK[role][form.pk] ?? 'Essa coluna não é única nesta tabela.',
      }
    }
    return { role, pkOk: true, ok: true, message: 'Estrutura correta: nome e chave primária ok.' }
  })

  const distinct = new Set(results.map((result) => result.role).filter(Boolean))
  const ok = results.every((result) => result.ok) && distinct.size === 3
  return { results, ok }
}

export const CHIP_REASON: Record<ChipKind, string> = {
  nome: 'Nome do aluno pertence à tabela Alunos: uma linha por aluno.',
  cidade: 'Cidade é atributo do aluno e fica na tabela Alunos.',
  telefone: 'Cada telefone precisa de uma linha própria na tabela Telefones, ligado ao aluno.',
  curso: 'Cada curso de um aluno precisa de uma linha própria na tabela Cursos.',
}

export const CHIP_KIND_LABEL: Record<ChipKind, string> = {
  nome: 'nome',
  cidade: 'cidade',
  telefone: 'telefone',
  curso: 'curso',
}

export const TOTAL_POINTS = 100

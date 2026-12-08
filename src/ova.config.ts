export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 16,
  slug: "ova-16-primeira-forma-normal",
  titulo: "Organizador de Planilha Bagunçada (1FN na Prática)",
  tituloCurto: "Primeira Forma Normal",
  subtitulo: "Separe dados repetidos e multivalorados em tabelas organizadas.",
  disciplina: "Banco de Dados",
  disciplinasVinculadas: ["Banco de Dados", "Modelagem de Dados"],
  descricao:
    "Ferramenta visual que exibe uma tabela com dados multivalorados e repetidos e guia o estudante na divisão em tabelas normalizadas ligadas por identificadores.",
  objetivos: [
    "Reconhecer violações da Primeira Forma Normal.",
    "Eliminar atributos multivalorados e grupos repetidos.",
    "Criar tabelas relacionadas com chaves primárias.",
    "Compreender os benefícios da normalização.",
  ],
  publico: 'Estudantes de 14 a 17 anos (Ensino Médio Técnico)',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-16-primeira-forma-normal",
}

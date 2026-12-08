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
  numero: 21,
  slug: "ova-21-arvore-diretorios",
  titulo: "Explorador de Pastas e Caminhos (Absoluto vs. Relativo)",
  tituloCurto: "Caminhos de Pastas",
  subtitulo: "Navegue pela árvore de diretórios e escreva o caminho certo.",
  disciplina: "Sistemas Operacionais",
  disciplinasVinculadas: ["Sistemas Operacionais", "Informática Básica"],
  descricao:
    "Árvore de diretórios interativa em que o estudante pratica a navegação e a escrita de caminhos relativos e absolutos para localizar arquivos.",
  objetivos: [
    "Diferenciar caminhos absolutos e relativos.",
    "Utilizar os símbolos ., .. e / corretamente.",
    "Compreender a estrutura hierárquica do sistema de arquivos.",
    "Localizar arquivos com comandos de navegação.",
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
  repoUrl: "https://github.com/douglasou-prof/ova-21-arvore-diretorios",
}

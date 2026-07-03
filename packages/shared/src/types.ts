// Tipos compartilhados front/back — espelham o schema BD_AcquaFit_ControleAcesso.

export type AlunoStatus = "ATIVO" | "INADIMPLENTE" | "INATIVO";
export type AlunoSituacao = "ATIVO" | "INADIMPLENTE" | "INATIVO" | "EXAME_EXPIRADO";
export type ExameStatus = "VALIDO" | "EXPIRADO";

export interface Plano {
  Nome: string;
  Descricao: string | null;
  Valor: number;
  Vigencia: number | null;
}

export interface Funcionario {
  CPF: string;
  Nome: string;
  Cargo: string | null;
  Email: string | null;
  // Senha nunca trafega para o front.
}

export interface Aluno {
  Matricula: number;
  Nome: string;
  CPF: string;
  Data_nascimento: string | null;
  Endereco: string | null;
  Email: string | null;
  Telefone: string | null;
  Foto: string | null;
  Status: AlunoStatus;
  Nome_plano: string | null;
  Situacao?: AlunoSituacao; // calculado no GET /alunos
}

export interface Turma {
  Cod_turma: number;
  Modalidade: string;
  Horario: string | null;
  Capacidade: number | null;
  Localizacao: string | null;
  CPF_funcionario: string | null;
}

export interface TurmaComVagas extends Turma {
  Matriculados: number;
}

export interface Pagamento {
  Matricula: number;
  Data_vencimento: string;
  Data_pagamento: string | null;
  Valor_cobrado: number;
  Valor_pago: number | null;
  Forma_pagamento: string | null;
  Nome_aluno?: string;
}

export interface Exame {
  Matricula: number;
  Data_realizacao: string;
  Data_validade: string | null;
  CRM_medico: string | null;
  Nome_medico: string | null;
  Status: ExameStatus | null;
  Nome_aluno?: string;
}

export interface Catraca {
  Num_serie: string;
  Modelo: string | null;
}

export interface HistoricoAcesso {
  Matricula: number;
  Num_serie: string;
  Data_acesso: string;
  Evento: string | null;
  Autorizado: 0 | 1;
  Motivo_bloqueio: string | null;
  Nome_aluno?: string;
}

// Requisição/resposta da catraca
export interface AcessoRequest {
  matricula: number;
  num_serie: string;
}

export interface AcessoResult {
  autorizado: boolean;
  motivo?: string;
  aluno?: string;
  data_acesso: string;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  funcionario: Funcionario;
}

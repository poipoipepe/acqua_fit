import { query, exec } from "./db.ts";

// Regra 3 — inadimplência: parcela em aberto vencida há mais de 5 dias.
export async function estaInadimplente(matricula: number): Promise<boolean> {
  const rows = await query(
    `SELECT 1 FROM PAGAMENTO
      WHERE Matricula = ?
        AND Data_pagamento IS NULL
        AND Data_vencimento < DATE_SUB(CURDATE(), INTERVAL 5 DAY)
      LIMIT 1`,
    [matricula]
  );
  return rows.length > 0;
}

// Regra 4/5 — exame válido: existe exame com validade >= hoje.
export async function exameValido(matricula: number): Promise<boolean> {
  const rows = await query(
    `SELECT 1 FROM EXAME_MEDICO
      WHERE Matricula = ?
        AND Data_validade IS NOT NULL
        AND Data_validade >= CURDATE()
      LIMIT 1`,
    [matricula]
  );
  return rows.length > 0;
}

// Regra 6 — lotação: matriculados atuais < capacidade da turma.
export async function turmaTemVaga(cod_turma: number): Promise<boolean> {
  const rows = await query<{ Capacidade: number | null; Matriculados: number }>(
    `SELECT t.Capacidade,
            (SELECT COUNT(*) FROM ALUNO_TURMA at WHERE at.Cod_turma = t.Cod_turma) AS Matriculados
       FROM TURMA t WHERE t.Cod_turma = ?`,
    [cod_turma]
  );
  if (rows.length === 0) return false;
  const { Capacidade, Matriculados } = rows[0];
  if (Capacidade == null) return true; // sem limite definido
  return Matriculados < Capacidade;
}

// Atualiza status do aluno (usado ao detectar inadimplência).
export async function setStatus(matricula: number, status: string) {
  await exec(`UPDATE ALUNO SET Status = ? WHERE Matricula = ?`, [status, matricula]);
}

// Recalcula Status do exame conforme validade (usado ao registrar/listar).
export async function statusExame(dataValidade: string): Promise<"VALIDO" | "EXPIRADO"> {
  const rows = await query<{ expirado: number }>(
    `SELECT (? < CURDATE()) AS expirado`,
    [dataValidade]
  );
  return rows[0]?.expirado ? "EXPIRADO" : "VALIDO";
}

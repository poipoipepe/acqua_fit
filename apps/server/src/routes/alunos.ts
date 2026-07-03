import { Hono } from "hono";
import { z } from "zod";
import { query, exec } from "../db.ts";

export const alunosRoutes = new Hono();

const alunoSchema = z.object({
  Nome: z.string().min(1),
  CPF: z.string().min(1),
  Data_nascimento: z.string().nullable().optional(),
  Endereco: z.string().nullable().optional(),
  Email: z.string().nullable().optional(),
  Telefone: z.string().nullable().optional(),
  Foto: z.string().nullable().optional(),
  Status: z.enum(["ATIVO", "INADIMPLENTE", "INATIVO"]).default("ATIVO"),
  Nome_plano: z.string().nullable().optional(),
});

alunosRoutes.get("/", async (c) => {
  // Situacao = estado efetivo calculado ao vivo (regras 3 e 5), sem depender
  // de passagem prévia pela catraca. INATIVO > EXAME_EXPIRADO > INADIMPLENTE > ATIVO.
  const rows = await query(
    `SELECT a.*,
       CASE
         WHEN a.Status = 'INATIVO' THEN 'INATIVO'
         WHEN NOT EXISTS (
           SELECT 1 FROM EXAME_MEDICO e
            WHERE e.Matricula = a.Matricula AND e.Data_validade >= CURDATE()
         ) THEN 'EXAME_EXPIRADO'
         WHEN EXISTS (
           SELECT 1 FROM PAGAMENTO p
            WHERE p.Matricula = a.Matricula AND p.Data_pagamento IS NULL
              AND p.Data_vencimento < DATE_SUB(CURDATE(), INTERVAL 5 DAY)
         ) THEN 'INADIMPLENTE'
         ELSE 'ATIVO'
       END AS Situacao
     FROM ALUNO a WHERE a.Excluido = 0 ORDER BY a.Nome`
  );
  return c.json(rows);
});

alunosRoutes.get("/:matricula", async (c) => {
  const rows = await query(`SELECT * FROM ALUNO WHERE Matricula = ?`, [c.req.param("matricula")]);
  if (rows.length === 0) return c.json({ error: "Aluno não encontrado" }, 404);
  return c.json(rows[0]);
});

alunosRoutes.post("/", async (c) => {
  const parsed = alunoSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "Dados inválidos", detalhes: parsed.error.issues }, 400);
  const a = parsed.data;

  // Regra 2 — aluno ATIVO precisa de plano existente.
  if (a.Status === "ATIVO" && !a.Nome_plano) {
    return c.json({ error: "Aluno ATIVO deve estar associado a um plano (Regra 2)." }, 400);
  }

  const result = await exec(
    `INSERT INTO ALUNO (Nome, CPF, Data_nascimento, Endereco, Email, Telefone, Foto, Status, Nome_plano)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [a.Nome, a.CPF, a.Data_nascimento ?? null, a.Endereco ?? null, a.Email ?? null,
     a.Telefone ?? null, a.Foto ?? null, a.Status, a.Nome_plano ?? null]
  );

  // Gera cobrança inicial com o valor do plano (vencimento hoje, em aberto).
  if (a.Nome_plano) {
    const planos = await query<{ Valor: number }>(`SELECT Valor FROM PLANO WHERE Nome = ?`, [a.Nome_plano]);
    if (planos[0]) {
      await exec(
        `INSERT INTO PAGAMENTO (Matricula, Data_vencimento, Valor_cobrado) VALUES (?, CURDATE(), ?)`,
        [result.insertId, planos[0].Valor]
      );
    }
  }
  return c.json({ ok: true, Matricula: result.insertId }, 201);
});

alunosRoutes.put("/:matricula", async (c) => {
  const parsed = alunoSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "Dados inválidos", detalhes: parsed.error.issues }, 400);
  const a = parsed.data;
  if (a.Status === "ATIVO" && !a.Nome_plano) {
    return c.json({ error: "Aluno ATIVO deve estar associado a um plano (Regra 2)." }, 400);
  }
  await exec(
    `UPDATE ALUNO SET Nome=?, CPF=?, Data_nascimento=?, Endereco=?, Email=?, Telefone=?, Foto=?, Status=?, Nome_plano=?
     WHERE Matricula=?`,
    [a.Nome, a.CPF, a.Data_nascimento ?? null, a.Endereco ?? null, a.Email ?? null,
     a.Telefone ?? null, a.Foto ?? null, a.Status, a.Nome_plano ?? null, c.req.param("matricula")]
  );
  return c.json({ ok: true });
});

// Soft-delete: marca Excluido=1 (preserva pagamentos, exames, histórico e turmas).
alunosRoutes.delete("/:matricula", async (c) => {
  await exec(`UPDATE ALUNO SET Excluido = 1, Status = 'INATIVO' WHERE Matricula = ?`, [c.req.param("matricula")]);
  return c.json({ ok: true });
});

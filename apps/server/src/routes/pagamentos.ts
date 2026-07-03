import { Hono } from "hono";
import { query, exec } from "../db.ts";
import { estaInadimplente, setStatus } from "../rules.ts";

export const pagamentosRoutes = new Hono();

pagamentosRoutes.get("/", async (c) => {
  const mat = c.req.query("matricula");
  const base = `SELECT p.*, a.Nome AS Nome_aluno
                  FROM PAGAMENTO p JOIN ALUNO a ON a.Matricula = p.Matricula`;
  const rows = mat
    ? await query(`${base} WHERE p.Matricula = ? ORDER BY p.Data_vencimento DESC`, [mat])
    : await query(`${base} ORDER BY p.Data_vencimento DESC`);
  return c.json(rows);
});

// Cria uma cobrança (parcela) para um aluno.
pagamentosRoutes.post("/", async (c) => {
  const b = await c.req.json();
  await exec(
    `INSERT INTO PAGAMENTO (Matricula, Data_vencimento, Valor_cobrado) VALUES (?, ?, ?)`,
    [b.Matricula, b.Data_vencimento, b.Valor_cobrado]
  );
  return c.json({ ok: true }, 201);
});

// Quita uma parcela. Se ficar em dia, reativa o aluno.
pagamentosRoutes.post("/quitar", async (c) => {
  const b = await c.req.json();
  await exec(
    `UPDATE PAGAMENTO SET Data_pagamento = CURDATE(), Valor_pago = ?, Forma_pagamento = ?
      WHERE Matricula = ? AND Data_vencimento = ?`,
    [b.Valor_pago ?? b.Valor_cobrado, b.Forma_pagamento ?? "PIX", b.Matricula, b.Data_vencimento]
  );
  // Se não há mais inadimplência, volta para ATIVO.
  if (!(await estaInadimplente(b.Matricula))) {
    await setStatus(b.Matricula, "ATIVO");
  }
  return c.json({ ok: true });
});

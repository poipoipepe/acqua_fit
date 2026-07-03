import { Hono } from "hono";
import { query, exec } from "../db.ts";

export const examesRoutes = new Hono();

examesRoutes.get("/", async (c) => {
  const mat = c.req.query("matricula");
  // Recalcula Status na leitura (regra 5): expirado se validade < hoje.
  const base = `SELECT e.Matricula, e.Data_realizacao, e.Data_validade, e.CRM_medico, e.Nome_medico,
                       a.Nome AS Nome_aluno,
                       CASE WHEN e.Data_validade < CURDATE() THEN 'EXPIRADO' ELSE 'VALIDO' END AS Status
                FROM EXAME_MEDICO e JOIN ALUNO a ON a.Matricula = e.Matricula`;
  const rows = mat
    ? await query(`${base} WHERE e.Matricula = ? ORDER BY e.Data_realizacao DESC`, [mat])
    : await query(`${base} ORDER BY e.Data_realizacao DESC`);
  return c.json(rows);
});

// Registra exame. Regra 4: validade = realizacao + 12 meses (calculado no SQL).
examesRoutes.post("/", async (c) => {
  const b = await c.req.json();
  await exec(
    `INSERT INTO EXAME_MEDICO (Matricula, Data_realizacao, Data_validade, CRM_medico, Nome_medico, Status)
     VALUES (?, ?, DATE_ADD(?, INTERVAL 12 MONTH), ?, ?,
             CASE WHEN DATE_ADD(?, INTERVAL 12 MONTH) < CURDATE() THEN 'EXPIRADO' ELSE 'VALIDO' END)`,
    [b.Matricula, b.Data_realizacao, b.Data_realizacao, b.CRM_medico ?? null, b.Nome_medico ?? null, b.Data_realizacao]
  );
  return c.json({ ok: true }, 201);
});

import { Hono } from "hono";
import { query, exec } from "../db.ts";
import { turmaTemVaga } from "../rules.ts";

export const turmasRoutes = new Hono();

// Lista turmas com contagem de matriculados.
turmasRoutes.get("/", async (c) => {
  const rows = await query(
    `SELECT t.*,
            (SELECT COUNT(*) FROM ALUNO_TURMA at WHERE at.Cod_turma = t.Cod_turma) AS Matriculados
       FROM TURMA t ORDER BY t.Modalidade`
  );
  return c.json(rows);
});

turmasRoutes.post("/", async (c) => {
  const b = await c.req.json();
  const result = await exec(
    `INSERT INTO TURMA (Modalidade, Horario, Capacidade, Localizacao, CPF_funcionario)
     VALUES (?, ?, ?, ?, ?)`,
    [b.Modalidade, b.Horario ?? null, b.Capacidade ?? null, b.Localizacao ?? null, b.CPF_funcionario ?? null]
  );
  return c.json({ ok: true, Cod_turma: result.insertId }, 201);
});

// Alunos de uma turma.
turmasRoutes.get("/:cod/alunos", async (c) => {
  const rows = await query(
    `SELECT a.Matricula, a.Nome, a.Status
       FROM ALUNO_TURMA at JOIN ALUNO a ON a.Matricula = at.Matricula
      WHERE at.Cod_turma = ?`,
    [c.req.param("cod")]
  );
  return c.json(rows);
});

// Matricula aluno na turma — Regra 6 (lotação máxima).
turmasRoutes.post("/:cod/matricular", async (c) => {
  const cod = Number(c.req.param("cod"));
  const b = await c.req.json();

  if (!(await turmaTemVaga(cod))) {
    return c.json({ error: "Turma lotada — capacidade máxima atingida (Regra 6)." }, 409);
  }
  try {
    await exec(`INSERT INTO ALUNO_TURMA (Matricula, Cod_turma) VALUES (?, ?)`, [b.Matricula, cod]);
  } catch (e: any) {
    if (e?.code === "ER_DUP_ENTRY") return c.json({ error: "Aluno já matriculado nesta turma." }, 409);
    throw e;
  }
  return c.json({ ok: true }, 201);
});

turmasRoutes.delete("/:cod/matricular/:matricula", async (c) => {
  await exec(`DELETE FROM ALUNO_TURMA WHERE Cod_turma = ? AND Matricula = ?`, [
    c.req.param("cod"),
    c.req.param("matricula"),
  ]);
  return c.json({ ok: true });
});

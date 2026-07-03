import { Hono } from "hono";
import { z } from "zod";
import { query, exec } from "../db.ts";
import { estaInadimplente, exameValido, setStatus } from "../rules.ts";
import type { AcessoResult } from "@acqua/shared";

export const acessoRoutes = new Hono();

const acessoSchema = z.object({
  matricula: z.number().int(),
  num_serie: z.string().min(1),
});

// POST /acesso — simulação da catraca. Regras 3, 5, 7 e 8.
acessoRoutes.post("/", async (c) => {
  const parsed = acessoSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: "matricula e num_serie são obrigatórios" }, 400);
  const { matricula, num_serie } = parsed.data;

  const alunos = await query<{ Nome: string; Status: string }>(
    `SELECT Nome, Status FROM ALUNO WHERE Matricula = ?`,
    [matricula]
  );
  const catracas = await query(`SELECT 1 FROM CATRACA WHERE Num_serie = ?`, [num_serie]);

  let autorizado = true;
  let motivo: string | undefined;

  if (alunos.length === 0) {
    return c.json({ error: "Aluno não encontrado" }, 404);
  }
  if (catracas.length === 0) {
    return c.json({ error: "Catraca não encontrada" }, 404);
  }

  const aluno = alunos[0];

  // Regra 5 — bloqueio sanitário (exame expirado) tem prioridade.
  if (!(await exameValido(matricula))) {
    autorizado = false;
    motivo = "Exame médico expirado";
  }
  // Regra 3 — inadimplência (>5 dias): marca status e bloqueia.
  else if (await estaInadimplente(matricula)) {
    autorizado = false;
    motivo = "Inadimplência";
    await setStatus(matricula, "INADIMPLENTE");
  }
  // Aluno inativo manualmente.
  else if (aluno.Status === "INATIVO") {
    autorizado = false;
    motivo = "Aluno inativo";
  }

  // Regra 7 — auditoria: SEMPRE grava o evento. Regra 8 — motivo quando negado.
  await exec(
    `INSERT INTO HISTORICO_ACESSO (Matricula, Num_serie, Evento, Autorizado, Motivo_bloqueio)
     VALUES (?, ?, ?, ?, ?)`,
    [matricula, num_serie, autorizado ? "LIBERADO" : "NEGADO", autorizado ? 1 : 0, motivo ?? null]
  );

  const rows = await query<{ Data_acesso: string }>(
    `SELECT Data_acesso FROM HISTORICO_ACESSO WHERE Matricula = ? AND Num_serie = ?
      ORDER BY Data_acesso DESC LIMIT 1`,
    [matricula, num_serie]
  );

  const resp: AcessoResult = {
    autorizado,
    motivo,
    aluno: aluno.Nome,
    data_acesso: rows[0]?.Data_acesso ?? "",
  };
  return c.json(resp);
});

// GET /acesso/historico — log de auditoria.
acessoRoutes.get("/historico", async (c) => {
  const rows = await query(
    `SELECT h.Matricula, h.Num_serie, h.Data_acesso, h.Evento, h.Autorizado, h.Motivo_bloqueio,
            a.Nome AS Nome_aluno
       FROM HISTORICO_ACESSO h JOIN ALUNO a ON a.Matricula = h.Matricula
      ORDER BY h.Data_acesso DESC
      LIMIT 100`
  );
  return c.json(rows);
});

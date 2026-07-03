import { Hono } from "hono";
import { query, exec } from "../db.ts";

export const planosRoutes = new Hono();

planosRoutes.get("/", async (c) => {
  const rows = await query(`SELECT * FROM PLANO ORDER BY Valor`);
  return c.json(rows);
});

planosRoutes.post("/", async (c) => {
  const b = await c.req.json();
  await exec(
    `INSERT INTO PLANO (Nome, Descricao, Valor, Vigencia) VALUES (?, ?, ?, ?)`,
    [b.Nome, b.Descricao ?? null, b.Valor, b.Vigencia ?? null]
  );
  return c.json({ ok: true }, 201);
});

planosRoutes.delete("/:nome", async (c) => {
  await exec(`DELETE FROM PLANO WHERE Nome = ?`, [c.req.param("nome")]);
  return c.json({ ok: true });
});

import { Hono } from "hono";
import { query, exec } from "../db.ts";

export const catracasRoutes = new Hono();

catracasRoutes.get("/", async (c) => {
  const rows = await query(`SELECT * FROM CATRACA ORDER BY Num_serie`);
  return c.json(rows);
});

catracasRoutes.post("/", async (c) => {
  const b = await c.req.json();
  await exec(`INSERT INTO CATRACA (Num_serie, Modelo) VALUES (?, ?)`, [b.Num_serie, b.Modelo ?? null]);
  return c.json({ ok: true }, 201);
});

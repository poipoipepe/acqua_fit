import { Hono } from "hono";
import bcrypt from "bcryptjs";
import { query, exec } from "../db.ts";

export const funcionariosRoutes = new Hono();

funcionariosRoutes.get("/", async (c) => {
  const rows = await query(`SELECT CPF, Nome, Cargo, Email FROM FUNCIONARIO ORDER BY Nome`);
  return c.json(rows);
});

funcionariosRoutes.post("/", async (c) => {
  const b = await c.req.json();
  const hash = await bcrypt.hash(b.Senha ?? "mudar123", 10);
  await exec(
    `INSERT INTO FUNCIONARIO (CPF, Nome, Cargo, Email, Senha) VALUES (?, ?, ?, ?, ?)`,
    [b.CPF, b.Nome, b.Cargo ?? null, b.Email ?? null, hash]
  );
  return c.json({ ok: true }, 201);
});

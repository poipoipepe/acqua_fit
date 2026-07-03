import { Hono } from "hono";
import { sign } from "hono/jwt";
import { jwt } from "hono/jwt";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { query } from "./db.ts";
import type { Funcionario } from "@acqua/shared";

const SECRET = process.env.JWT_SECRET ?? "dev-secret";

const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
});

export const authRoutes = new Hono();

authRoutes.post("/login", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: "Dados inválidos" }, 400);

  const { email, senha } = parsed.data;
  const rows = await query<Funcionario & { Senha: string }>(
    `SELECT CPF, Nome, Cargo, Email, Senha FROM FUNCIONARIO WHERE Email = ? LIMIT 1`,
    [email]
  );
  const func = rows[0];
  if (!func || !(await bcrypt.compare(senha, func.Senha))) {
    return c.json({ error: "Credenciais inválidas" }, 401);
  }

  const token = await sign(
    { cpf: func.CPF, nome: func.Nome, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8 },
    SECRET
  );
  const { Senha, ...funcionario } = func;
  return c.json({ token, funcionario });
});

// Middleware para proteger rotas.
export const authMiddleware = jwt({ secret: SECRET, alg: "HS256" });

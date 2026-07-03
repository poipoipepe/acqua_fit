import { Hono } from "hono";
import { cors } from "hono/cors";
import { authRoutes, authMiddleware } from "./auth.ts";
import { planosRoutes } from "./routes/planos.ts";
import { funcionariosRoutes } from "./routes/funcionarios.ts";
import { alunosRoutes } from "./routes/alunos.ts";
import { turmasRoutes } from "./routes/turmas.ts";
import { pagamentosRoutes } from "./routes/pagamentos.ts";
import { examesRoutes } from "./routes/exames.ts";
import { catracasRoutes } from "./routes/catracas.ts";
import { acessoRoutes } from "./routes/acesso.ts";

const app = new Hono();

app.use("*", cors());

app.get("/", (c) => c.json({ app: "AcquaFit — Controle de Acesso", status: "ok" }));

// Login é público.
app.route("/auth", authRoutes);

// Demais rotas exigem token JWT. (Simples para demo.)
app.use("/planos/*", authMiddleware);
app.use("/funcionarios/*", authMiddleware);
app.use("/alunos/*", authMiddleware);
app.use("/turmas/*", authMiddleware);
app.use("/pagamentos/*", authMiddleware);
app.use("/exames/*", authMiddleware);
app.use("/catracas/*", authMiddleware);
app.use("/acesso/*", authMiddleware);

app.route("/planos", planosRoutes);
app.route("/funcionarios", funcionariosRoutes);
app.route("/alunos", alunosRoutes);
app.route("/turmas", turmasRoutes);
app.route("/pagamentos", pagamentosRoutes);
app.route("/exames", examesRoutes);
app.route("/catracas", catracasRoutes);
app.route("/acesso", acessoRoutes);

const port = Number(process.env.PORT ?? 3000);
console.log(`AcquaFit API rodando em http://localhost:${port}`);

export default {
  port,
  fetch: app.fetch,
};

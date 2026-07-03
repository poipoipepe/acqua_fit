// Cria schema, insere funcionário admin (bcrypt) e roda o seed.
// Uso: bun run db:setup  (na raiz)  ou  bun src/scripts/setup-db.ts (no server)
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..", "..", "..");
const schemaSql = readFileSync(join(ROOT, "db", "schema.sql"), "utf8");
const seedSql = readFileSync(join(ROOT, "db", "seed.sql"), "utf8");

const ADMIN = {
  CPF: "000.000.000-00",
  Nome: "Administrador",
  Cargo: "Gestor",
  Email: "admin@acquafit.com",
  Senha: "admin123",
};

async function main() {
  // Conecta sem database para poder criar o schema.
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "root",
    multipleStatements: true,
  });

  console.log("→ Criando schema...");
  await conn.query(schemaSql);

  console.log("→ Inserindo funcionário admin...");
  const hash = await bcrypt.hash(ADMIN.Senha, 10);
  await conn.query(
    `INSERT INTO acqua_fit.FUNCIONARIO (CPF, Nome, Cargo, Email, Senha)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE Senha = VALUES(Senha)`,
    [ADMIN.CPF, ADMIN.Nome, ADMIN.Cargo, ADMIN.Email, hash]
  );

  console.log("→ Rodando seed...");
  await conn.query(seedSql);

  await conn.end();
  console.log("\n✔ Banco pronto.");
  console.log(`  Login demo:  ${ADMIN.Email} / ${ADMIN.Senha}`);
}

main().catch((e) => {
  console.error("Erro no setup:", e);
  process.exit(1);
});

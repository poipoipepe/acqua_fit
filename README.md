# AcquaFit — Controle de Acesso

Monorepo Bun (demo) para gestão de acesso da academia AcquaFit: alunos, planos, turmas, pagamentos, exames médicos e **simulação de catraca** com as 8 regras de negócio.

## Stack
- **Runtime:** Bun (workspaces)
- **Backend:** Hono + `mysql2` (`apps/server`)
- **Frontend:** React + Vite + TypeScript (`apps/web`)
- **Tipos compartilhados:** `packages/shared`
- **DB:** MySQL local (`acqua_fit`)

## Pré-requisitos
- [Bun](https://bun.sh) instalado
- MySQL rodando em `localhost:3306`

## Setup
```bash
bun install
cp .env.example .env    # ajuste DB_USER / DB_PASSWORD se necessário
bun run db:setup        # cria schema + seed + admin
```

Login demo: **admin@acquafit.com** / **admin123**

## Rodar
```bash
bun run dev             # sobe API (:3000) + web (:5173)
# ou separado:
bun run dev:server
bun run dev:web
```
Abra http://localhost:5173

## Regras de negócio (onde ficam)
| # | Regra | Local |
|---|-------|-------|
| 1 | Matrícula única | `ALUNO.Matricula` (DB) |
| 2 | Aluno ativo tem plano | `apps/server/src/routes/alunos.ts` |
| 3 | Bloqueio por inadimplência (>5 dias) | `rules.ts::estaInadimplente` + `acesso.ts` |
| 4 | Validade exame = 12 meses | `routes/exames.ts` |
| 5 | Bloqueio sanitário (exame expirado) | `rules.ts::exameValido` + `acesso.ts` |
| 6 | Lotação máxima da turma | `rules.ts::turmaTemVaga` + `routes/turmas.ts` |
| 7 | Auditoria de acesso | `routes/acesso.ts` (grava sempre) |
| 8 | Registro de negativa (motivo) | `routes/acesso.ts` |

## Cenários do seed (para testar a catraca)
- **Ana (#1):** tudo em dia → **LIBERADO**
- **Bruno (#2):** parcela vencida há 10 dias → **NEGADO / Inadimplência**
- **Carla (#3):** exame expirado → **NEGADO / Exame médico expirado**
- **Diego (#4):** tudo em dia → **LIBERADO**

Turma "Natação" (cap. 2) já vem cheia → testar Regra 6 na tela Turmas.

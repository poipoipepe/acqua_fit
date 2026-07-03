import { useEffect, useState } from "react";
import { api } from "../api.ts";
import type { TurmaComVagas, Aluno } from "@acqua/shared";

type Matriculado = { Matricula: number; Nome: string; Status: string };

export default function Turmas() {
  const [turmas, setTurmas] = useState<TurmaComVagas[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [membros, setMembros] = useState<Record<number, Matriculado[]>>({});
  const [sel, setSel] = useState<Record<number, number | "">>({});
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ Modalidade: "", Horario: "", Capacidade: "", Localizacao: "" });

  async function carregar() {
    const ts = await api.get<TurmaComVagas[]>("/turmas");
    setTurmas(ts);
    // carrega alunos de cada turma
    const entries = await Promise.all(
      ts.map(async (t) => [t.Cod_turma, await api.get<Matriculado[]>(`/turmas/${t.Cod_turma}/alunos`)] as const)
    );
    setMembros(Object.fromEntries(entries));
  }
  useEffect(() => { carregar(); api.get<Aluno[]>("/alunos").then(setAlunos); }, []);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/turmas", {
      Modalidade: form.Modalidade, Horario: form.Horario || null,
      Capacidade: form.Capacidade ? Number(form.Capacidade) : null, Localizacao: form.Localizacao || null,
    });
    setForm({ Modalidade: "", Horario: "", Capacidade: "", Localizacao: "" });
    carregar();
  }

  async function matricular(cod: number) {
    setMsg("");
    const mat = sel[cod];
    if (!mat) return;
    try {
      await api.post(`/turmas/${cod}/matricular`, { Matricula: Number(mat) });
      setMsg("✅ Matriculado.");
      setSel({ ...sel, [cod]: "" });
      carregar();
    } catch (e: any) {
      setMsg("⛔ " + e.message);
    }
  }

  async function remover(cod: number, matricula: number) {
    setMsg("");
    await api.del(`/turmas/${cod}/matricular/${matricula}`);
    carregar();
  }

  return (
    <>
      <h2>Turmas</h2>
      <div className="card">
        <form onSubmit={criar} className="row">
          <input placeholder="Modalidade" value={form.Modalidade} onChange={(e) => setForm({ ...form, Modalidade: e.target.value })} required />
          <input placeholder="Horário" value={form.Horario} onChange={(e) => setForm({ ...form, Horario: e.target.value })} />
          <input placeholder="Capacidade" type="number" value={form.Capacidade} onChange={(e) => setForm({ ...form, Capacidade: e.target.value })} />
          <input placeholder="Localização" value={form.Localizacao} onChange={(e) => setForm({ ...form, Localizacao: e.target.value })} />
          <button type="submit">Criar turma</button>
        </form>
      </div>
      {msg && <p className={msg.startsWith("⛔") ? "error" : ""}>{msg}</p>}
      {turmas.map((t) => {
        const lotada = t.Capacidade != null && t.Matriculados >= t.Capacidade;
        const inscritos = membros[t.Cod_turma] ?? [];
        const inscritosIds = new Set(inscritos.map((m) => m.Matricula));
        const disponiveis = alunos.filter((a) => !inscritosIds.has(a.Matricula));
        return (
          <div className="card" key={t.Cod_turma}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <b>{t.Modalidade}</b>
              <span style={{ color: lotada ? "var(--err)" : "var(--muted)" }}>
                {t.Matriculados}/{t.Capacidade ?? "∞"} {lotada && "(LOTADA)"}
              </span>
            </div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>{t.Horario} · {t.Localizacao}</div>

            {inscritos.length > 0 && (
              <table style={{ marginTop: 12 }}>
                <tbody>
                  {inscritos.map((m) => (
                    <tr key={m.Matricula}>
                      <td style={{ width: 60 }}>#{m.Matricula}</td>
                      <td>{m.Nome}</td>
                      <td style={{ textAlign: "right" }}>
                        <button className="ghost" onClick={() => remover(t.Cod_turma, m.Matricula)}>Remover</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div className="row" style={{ marginTop: 10 }}>
              <select
                value={sel[t.Cod_turma] ?? ""}
                disabled={lotada}
                onChange={(e) => setSel({ ...sel, [t.Cod_turma]: e.target.value ? Number(e.target.value) : "" })}
              >
                <option value="">{lotada ? "Turma lotada" : "Selecione aluno…"}</option>
                {disponiveis.map((a) => <option key={a.Matricula} value={a.Matricula}>#{a.Matricula} {a.Nome}</option>)}
              </select>
              <button onClick={() => matricular(t.Cod_turma)} disabled={lotada || !sel[t.Cod_turma]}>Matricular</button>
            </div>
          </div>
        );
      })}
    </>
  );
}

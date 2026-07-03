import { useEffect, useState } from "react";
import { api } from "../api.ts";
import type { Exame, Aluno } from "@acqua/shared";

export default function Exames() {
  const [exames, setExames] = useState<Exame[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [form, setForm] = useState({ Matricula: "", Data_realizacao: "", CRM_medico: "", Nome_medico: "" });

  function carregar() { api.get<Exame[]>("/exames").then(setExames); }
  useEffect(() => { carregar(); api.get<Aluno[]>("/alunos").then(setAlunos); }, []);

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/exames", {
      Matricula: Number(form.Matricula), Data_realizacao: form.Data_realizacao,
      CRM_medico: form.CRM_medico || null, Nome_medico: form.Nome_medico || null,
    });
    setForm({ Matricula: "", Data_realizacao: "", CRM_medico: "", Nome_medico: "" });
    carregar();
  }

  const nome = (m: number) => alunos.find((a) => a.Matricula === m)?.Nome ?? `#${m}`;

  return (
    <>
      <h2>Exames Médicos</h2>
      <p style={{ color: "var(--muted)", marginTop: -8 }}>Validade calculada automaticamente: realização + 12 meses.</p>
      <div className="card">
        <form onSubmit={registrar} className="row">
          <select value={form.Matricula} onChange={(e) => setForm({ ...form, Matricula: e.target.value })} required>
            <option value="">Aluno…</option>
            {alunos.map((a) => <option key={a.Matricula} value={a.Matricula}>#{a.Matricula} {a.Nome}</option>)}
          </select>
          <input type="date" value={form.Data_realizacao} onChange={(e) => setForm({ ...form, Data_realizacao: e.target.value })} required />
          <input placeholder="CRM" value={form.CRM_medico} onChange={(e) => setForm({ ...form, CRM_medico: e.target.value })} />
          <input placeholder="Médico" value={form.Nome_medico} onChange={(e) => setForm({ ...form, Nome_medico: e.target.value })} />
          <button type="submit">Registrar</button>
        </form>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Aluno</th><th>Realização</th><th>Validade</th><th>Status</th></tr></thead>
          <tbody>
            {exames.map((ex, i) => (
              <tr key={i}>
                <td>{ex.Nome_aluno ?? nome(ex.Matricula)}</td>
                <td>{ex.Data_realizacao}</td>
                <td>{ex.Data_validade}</td>
                <td><span className={`badge ${(ex.Status ?? "").toLowerCase()}`}>{ex.Status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

import { useEffect, useState } from "react";
import { api } from "../api.ts";
import type { Aluno, Plano } from "@acqua/shared";

const vazio = { Nome: "", CPF: "", Email: "", Telefone: "", Status: "ATIVO", Nome_plano: "" };

export default function Alunos() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [form, setForm] = useState<any>(vazio);
  const [erro, setErro] = useState("");

  function carregar() {
    api.get<Aluno[]>("/alunos").then(setAlunos);
  }
  useEffect(() => {
    carregar();
    api.get<Plano[]>("/planos").then(setPlanos);
  }, []);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    try {
      await api.post("/alunos", { ...form, Nome_plano: form.Nome_plano || null });
      setForm(vazio);
      carregar();
    } catch (e: any) {
      setErro(e.message);
    }
  }

  async function remover(m: number) {
    await api.del(`/alunos/${m}`);
    carregar();
  }

  return (
    <>
      <h2>Alunos</h2>
      <div className="card">
        <form onSubmit={criar}>
          <div className="row">
            <input placeholder="Nome" value={form.Nome} onChange={(e) => setForm({ ...form, Nome: e.target.value })} required />
            <input placeholder="CPF" value={form.CPF} onChange={(e) => setForm({ ...form, CPF: e.target.value })} required />
            <input placeholder="Email" value={form.Email} onChange={(e) => setForm({ ...form, Email: e.target.value })} />
            <select value={form.Status} onChange={(e) => setForm({ ...form, Status: e.target.value })}>
              <option>ATIVO</option>
              <option>INATIVO</option>
            </select>
            <select value={form.Nome_plano} onChange={(e) => setForm({ ...form, Nome_plano: e.target.value })}>
              <option value="">— plano —</option>
              {planos.map((p) => <option key={p.Nome}>{p.Nome}</option>)}
            </select>
            <button type="submit">Cadastrar</button>
          </div>
          {erro && <p className="error">{erro}</p>}
        </form>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>Mat.</th><th>Nome</th><th>CPF</th><th>Plano</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {alunos.map((a) => (
              <tr key={a.Matricula}>
                <td>#{a.Matricula}</td>
                <td>{a.Nome}</td>
                <td>{a.CPF}</td>
                <td>{a.Nome_plano ?? "—"}</td>
                <td>
                  {(() => {
                    const sit = a.Situacao ?? a.Status;
                    const cls = sit === "EXAME_EXPIRADO" ? "expirado" : sit.toLowerCase();
                    const label = sit === "EXAME_EXPIRADO" ? "EXAME EXPIRADO" : sit;
                    return <span className={`badge ${cls}`}>{label}</span>;
                  })()}
                </td>
                <td><button className="ghost" onClick={() => remover(a.Matricula)}>Excluir</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

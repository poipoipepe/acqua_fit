import { useEffect, useState } from "react";
import { api } from "../api.ts";
import type { Plano } from "@acqua/shared";

export default function Planos() {
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [form, setForm] = useState({ Nome: "", Descricao: "", Valor: "", Vigencia: "" });

  function carregar() { api.get<Plano[]>("/planos").then(setPlanos); }
  useEffect(carregar, []);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/planos", {
      Nome: form.Nome,
      Descricao: form.Descricao || null,
      Valor: Number(form.Valor),
      Vigencia: form.Vigencia ? Number(form.Vigencia) : null,
    });
    setForm({ Nome: "", Descricao: "", Valor: "", Vigencia: "" });
    carregar();
  }

  return (
    <>
      <h2>Planos</h2>
      <div className="card">
        <form onSubmit={criar} className="row">
          <input placeholder="Nome" value={form.Nome} onChange={(e) => setForm({ ...form, Nome: e.target.value })} required />
          <input placeholder="Descrição" value={form.Descricao} onChange={(e) => setForm({ ...form, Descricao: e.target.value })} />
          <input placeholder="Valor" type="number" step="0.01" value={form.Valor} onChange={(e) => setForm({ ...form, Valor: e.target.value })} required />
          <input placeholder="Vigência (meses)" type="number" value={form.Vigencia} onChange={(e) => setForm({ ...form, Vigencia: e.target.value })} />
          <button type="submit">Adicionar</button>
        </form>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Nome</th><th>Descrição</th><th>Valor</th><th>Vigência</th><th></th></tr></thead>
          <tbody>
            {planos.map((p) => (
              <tr key={p.Nome}>
                <td>{p.Nome}</td><td>{p.Descricao}</td>
                <td>R$ {Number(p.Valor).toFixed(2)}</td><td>{p.Vigencia} m</td>
                <td><button className="ghost" onClick={async () => { await api.del(`/planos/${p.Nome}`); carregar(); }}>Excluir</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

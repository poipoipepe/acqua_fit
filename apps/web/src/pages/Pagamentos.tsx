import { useEffect, useState } from "react";
import { api } from "../api.ts";
import type { Pagamento, Aluno } from "@acqua/shared";

export default function Pagamentos() {
  const [pags, setPags] = useState<Pagamento[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [form, setForm] = useState({ Matricula: "", Data_vencimento: "", Valor_cobrado: "" });

  function carregar() { api.get<Pagamento[]>("/pagamentos").then(setPags); }
  useEffect(() => { carregar(); api.get<Aluno[]>("/alunos").then(setAlunos); }, []);

  async function cobrar(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/pagamentos", {
      Matricula: Number(form.Matricula), Data_vencimento: form.Data_vencimento, Valor_cobrado: Number(form.Valor_cobrado),
    });
    setForm({ Matricula: "", Data_vencimento: "", Valor_cobrado: "" });
    carregar();
  }

  async function quitar(p: Pagamento) {
    await api.post("/pagamentos/quitar", {
      Matricula: p.Matricula, Data_vencimento: p.Data_vencimento, Valor_pago: p.Valor_cobrado, Forma_pagamento: "PIX",
    });
    carregar();
  }

  const nome = (m: number) => alunos.find((a) => a.Matricula === m)?.Nome ?? `#${m}`;

  return (
    <>
      <h2>Pagamentos</h2>
      <div className="card">
        <form onSubmit={cobrar} className="row">
          <select value={form.Matricula} onChange={(e) => setForm({ ...form, Matricula: e.target.value })} required>
            <option value="">Aluno…</option>
            {alunos.map((a) => <option key={a.Matricula} value={a.Matricula}>#{a.Matricula} {a.Nome}</option>)}
          </select>
          <input type="date" value={form.Data_vencimento} onChange={(e) => setForm({ ...form, Data_vencimento: e.target.value })} required />
          <input type="number" step="0.01" placeholder="Valor" value={form.Valor_cobrado} onChange={(e) => setForm({ ...form, Valor_cobrado: e.target.value })} required />
          <button type="submit">Gerar cobrança</button>
        </form>
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Aluno</th><th>Vencimento</th><th>Valor</th><th>Situação</th><th></th></tr></thead>
          <tbody>
            {pags.map((p, i) => {
              const pago = !!p.Data_pagamento;
              return (
                <tr key={i}>
                  <td>{p.Nome_aluno ?? nome(p.Matricula)}</td>
                  <td>{p.Data_vencimento}</td>
                  <td>R$ {Number(p.Valor_cobrado).toFixed(2)}</td>
                  <td><span className={`badge ${pago ? "ativo" : "inadimplente"}`}>{pago ? "PAGO" : "EM ABERTO"}</span></td>
                  <td>{!pago && <button onClick={() => quitar(p)}>Quitar</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

import { useEffect, useState } from "react";
import { api } from "../api.ts";
import type { Aluno, HistoricoAcesso } from "@acqua/shared";

export default function Dashboard() {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [hist, setHist] = useState<HistoricoAcesso[]>([]);

  useEffect(() => {
    api.get<Aluno[]>("/alunos").then(setAlunos);
    api.get<HistoricoAcesso[]>("/acesso/historico").then(setHist);
  }, []);

  const sit = (a: Aluno) => a.Situacao ?? a.Status;
  const ativos = alunos.filter((a) => sit(a) === "ATIVO").length;
  const inad = alunos.filter((a) => sit(a) === "INADIMPLENTE").length;
  const expirados = alunos.filter((a) => sit(a) === "EXAME_EXPIRADO").length;
  const negados = hist.filter((h) => h.Autorizado === 0).length;

  const cards = [
    ["Alunos", alunos.length],
    ["Ativos", ativos],
    ["Inadimplentes", inad],
    ["Exame expirado", expirados],
    ["Acessos negados", negados],
  ] as const;

  return (
    <>
      <h2>Dashboard</h2>
      <div className="row">
        {cards.map(([label, val]) => (
          <div className="card" key={label} style={{ flex: 1, minWidth: 140 }}>
            <div style={{ fontSize: 30, fontWeight: 700 }}>{val}</div>
            <div style={{ color: "var(--muted)" }}>{label}</div>
          </div>
        ))}
      </div>
    </>
  );
}

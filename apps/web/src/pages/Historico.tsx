import { useEffect, useState } from "react";
import { api } from "../api.ts";
import type { HistoricoAcesso } from "@acqua/shared";

export default function Historico() {
  const [hist, setHist] = useState<HistoricoAcesso[]>([]);

  useEffect(() => {
    api.get<HistoricoAcesso[]>("/acesso/historico").then(setHist);
  }, []);

  return (
    <>
      <h2>Histórico de Acessos</h2>
      <p style={{ color: "var(--muted)", marginTop: -8 }}>Auditoria de toda passagem pela catraca.</p>
      <div className="card">
        <table>
          <thead>
            <tr><th>Data/Hora</th><th>Aluno</th><th>Catraca</th><th>Evento</th><th>Motivo</th></tr>
          </thead>
          <tbody>
            {hist.map((h, i) => (
              <tr key={i}>
                <td>{h.Data_acesso}</td>
                <td>{h.Nome_aluno} (#{h.Matricula})</td>
                <td>{h.Num_serie}</td>
                <td>
                  <span className={`badge ${h.Autorizado ? "ativo" : "inadimplente"}`}>
                    {h.Autorizado ? "LIBERADO" : "NEGADO"}
                  </span>
                </td>
                <td>{h.Motivo_bloqueio ?? "—"}</td>
              </tr>
            ))}
            {hist.length === 0 && <tr><td colSpan={5} style={{ color: "var(--muted)" }}>Nenhum acesso registrado ainda.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

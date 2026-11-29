import type { Metadata } from "next";
import { teams } from "../data";

export const metadata: Metadata = { title: "Teams · Sports Rep" };

const pct = (w: number, l: number) => w / (w + l);

export default function TeamsPage() {
  const sorted = [...teams].sort((a, b) => pct(b.wins, b.losses) - pct(a.wins, a.losses));
  return (
    <>
      <section className="hero">
        <h1>Teams</h1>
        <p>Standings across every sport, ranked by win percentage.</p>
      </section>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Team</th><th>Sport</th><th>W</th><th>L</th><th>Pct</th></tr>
          </thead>
          <tbody>
            {sorted.map((t) => (
              <tr key={t.slug}>
                <td><span className="dot" style={{ background: t.color }} />{t.city} {t.name}</td>
                <td>{t.sport}</td>
                <td className="num">{t.wins}</td>
                <td className="num">{t.losses}</td>
                <td className="num">{pct(t.wins, t.losses).toFixed(3).replace(/^0/, "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

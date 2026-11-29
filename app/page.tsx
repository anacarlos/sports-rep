import Link from "next/link";
import { games, headlines, formatDate } from "./data";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Your league, in one place.</h1>
        <p>Latest headlines, team standings and upcoming games across basketball, soccer and baseball.</p>
      </section>

      <h2>Top headlines</h2>
      <div className="grid">
        {headlines.map((h) => (
          <article key={h.title} className="card">
            <span className="tag">{h.sport}</span>
            <h3>{h.title}</h3>
            <p>{h.summary}</p>
          </article>
        ))}
      </div>

      <h2>Coming up</h2>
      <div className="grid">
        {games.slice(0, 3).map((g) => (
          <div key={g.date + g.home} className="card">
            <span className="tag">{g.sport}</span>
            <h3>{g.away} @ {g.home}</h3>
            <p>{formatDate(g.date)} · {g.time} · {g.venue}</p>
          </div>
        ))}
      </div>
      <Link href="/schedule" className="more">Full schedule →</Link>
    </>
  );
}

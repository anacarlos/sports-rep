import type { Metadata } from "next";
import { games, formatDate } from "../data";

export const metadata: Metadata = { title: "Schedule · Sports Rep" };

export default function SchedulePage() {
  return (
    <>
      <section className="hero">
        <h1>Schedule</h1>
        <p>Upcoming games for the next two weeks.</p>
      </section>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Date</th><th>Matchup</th><th>Sport</th><th>Venue</th><th>Time</th></tr>
          </thead>
          <tbody>
            {games.map((g) => (
              <tr key={g.date + g.home}>
                <td>{formatDate(g.date)}</td>
                <td>{g.away} @ {g.home}</td>
                <td><span className="tag">{g.sport}</span></td>
                <td>{g.venue}</td>
                <td className="num">{g.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

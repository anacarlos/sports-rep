import Link from "next/link";
import { LEGAL_DOCS, LEGAL_UPDATED, type Block, type LegalDoc } from "@/lib/legal";

/** Text with [links](/path) and **bold**. */
function Rich({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return link[2].startsWith("/") ? <Link key={i} href={link[2]}>{link[1]}</Link> : <a key={i} href={link[2]}>{link[1]}</a>;
    return part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part;
  });
}

function Part({ block, label }: { block: Block; label: string }) {
  if (typeof block === "string") return <p><Rich text={block} /></p>;
  if ("list" in block) return <ul>{block.list.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>;
  return (
    <div className="legal-table" role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead><tr>{block.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {block.rows.map(([first, ...rest]) => (
            <tr key={first}><th scope="row">{first}</th>{rest.map((c, i) => <td key={i}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One legal page: a contents list beside the text, and links to the other legal pages. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <section className="wrap page-top">
      <div className="page-intro">
        <p className="eyebrow">Legal</p>
        <h1 className="display h-section">{doc.title}</h1>
        <p className="lede">{doc.lede}</p>
        <p className="muted legal-date">Last updated {LEGAL_UPDATED}</p>
      </div>
      <div className="help-layout">
        <aside className="help-side">
          <nav aria-label="On this page">
            <ul className="help-toc">
              {doc.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}
            </ul>
          </nav>
        </aside>
        <div className="legal">
          {doc.sections.map((s) => (
            <section key={s.id} id={s.id} className="help-topic" aria-labelledby={`${s.id}-title`}>
              <h2 id={`${s.id}-title`} className="h-card">{s.title}</h2>
              {s.body.map((b, i) => <Part key={i} block={b} label={s.title} />)}
            </section>
          ))}
          <nav aria-label="Other legal pages" className="help-links">
            {LEGAL_DOCS.filter((d) => d.path !== doc.path).map((d) => <Link key={d.path} href={d.path}>{d.title} →</Link>)}
          </nav>
        </div>
      </div>
    </section>
  );
}

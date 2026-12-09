import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getShared } from "@/lib/cms";
import { NotFoundBeacon } from "@/components/marketing/NotFoundBeacon";

export default async function NotFound() {
  const { notFound: c } = await getShared();
  const [first, ...rest] = c.ctas ?? [];
  return (
    <section className="section" style={{ minHeight: "60vh", display: "grid", placeItems: "center", textAlign: "center" }}>
      <NotFoundBeacon />
      <div className="container" style={{ maxWidth: 640 }}>
        <span className="eyebrow" style={{ justifyContent: "center" }}>{c.eyebrow}</span>
        <h1 style={{ fontSize: "var(--fs-h1)" }}>{c.title}</h1>
        <p className="lead" style={{ marginTop: 16 }}>{c.body}</p>
        <div className="btn-row" style={{ justifyContent: "center", marginTop: 28 }}>
          {first && <Link href={first.href} className="btn btn--primary">{first.label} <ArrowRight aria-hidden /></Link>}
          {rest.map((l) => <Link key={l.href} href={l.href} className="btn btn--ghost">{l.label}</Link>)}
        </div>
      </div>
    </section>
  );
}

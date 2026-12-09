import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getNavigation, getSettings } from "@/lib/cms";
import styles from "./Footer.module.css";
import { HomeLink } from "./HomeLink";

export async function Footer() {
  const [nav, settings] = await Promise.all([getNavigation(), getSettings()]);
  // Social profiles come from Site Settings (verified profiles only).
  const socialLinks = (settings.socialProfiles ?? []).filter((p) => p.label && p.url).map((p) => ({ label: p.label, href: p.url }));
  const invitation = nav.invitationCta?.[0];
  const bottom = nav.bottomLink?.[0];
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <HomeLink aria-label="SideKick CRM home" className={styles.logo}>
              <Image src="/brand/sidekick-crm-logo-footer.webp" alt="SideKick CRM" width={1024} height={490} sizes="238px" />
            </HomeLink>
            <p>{nav.footerTagline}</p>
            {socialLinks.length > 0 && (
              <ul role="list" className={styles.social}>
                {socialLinks.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} rel="me noopener">{s.label}</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className={styles.invitation}>
            <span>{nav.invitationKicker}</span>
            <p>{(nav.invitationLines ?? "").split("\n").flatMap((line, i) => (i ? [<br key={i} />, line] : [line]))}</p>
            {invitation && <Link href={invitation.href} className={styles.demo}>{invitation.label} <ArrowUpRight aria-hidden /></Link>}
          </div>
        </div>
        <nav className={styles.cols} aria-label="Footer">
          {(nav.footerColumns ?? []).map((col) => (
            <div key={col.title}>
              <h2 className={styles.colTitle}>{col.title}</h2>
              <ul role="list">
                {(col.links ?? []).map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}<ArrowRight aria-hidden /></Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className={`container ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} {nav.copyright || "SideKick CRM. All rights reserved."}</span>
        {bottom && <Link href={bottom.href} className={styles.fine}>{bottom.label} <ArrowUpRight aria-hidden /></Link>}
      </div>
    </footer>
  );
}

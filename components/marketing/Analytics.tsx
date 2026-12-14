import Script from "next/script";

const GA4 = /^G-[A-Z0-9]{4,15}$/;
const GTM = /^GTM-[A-Z0-9]{4,12}$/;

/**
 * The tag loader as one inline script. A browser that sends Global Privacy Control loads nothing (no GA4, no GTM and so
 * no ad tags inside GTM), as the Privacy Policy promises. IDs are re-validated so nothing typed in the CMS can run as code.
 */
export function loaderScript(ga4?: string | null, gtm?: string | null) {
  const g = ga4 && GA4.test(ga4) ? ga4 : null;
  const t = gtm && GTM.test(gtm) ? gtm : null;
  if (!g && !t) return null;
  const add = (src: string) => `var s=d.createElement('script');s.async=true;s.src='${src}';d.head.appendChild(s);`;
  return (
    `(function(w,d){if(w.navigator.globalPrivacyControl===true)return;w.dataLayer=w.dataLayer||[];` +
    (g ? `${add(`https://www.googletagmanager.com/gtag/js?id=${g}`)}w.gtag=function(){w.dataLayer.push(arguments)};w.gtag('js',new Date());w.gtag('config','${g}');` : "") +
    (t ? `w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});${add(`https://www.googletagmanager.com/gtm.js?id=${t}`)}` : "") +
    `})(window,document);`
  );
}

/** Rendered only in production and only when an owner has switched analytics on. */
export function Analytics({ ga4, gtm }: { ga4?: string | null; gtm?: string | null }) {
  const code = loaderScript(ga4, gtm);
  return code ? (
    <Script id="analytics" strategy="afterInteractive">
      {code}
    </Script>
  ) : null;
}

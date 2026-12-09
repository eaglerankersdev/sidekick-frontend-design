import Script from "next/script";

const GA4 = /^G-[A-Z0-9]{4,15}$/;
const GTM = /^GTM-[A-Z0-9]{4,12}$/;

/**
 * Google's official tags, built here from IDs only (re-validated), so nothing typed in the CMS can run as code.
 * Rendered only in production and only when an owner has switched analytics on.
 */
export function Analytics({ ga4, gtm }: { ga4?: string | null; gtm?: string | null }) {
  const g = ga4 && GA4.test(ga4) ? ga4 : null;
  const t = gtm && GTM.test(gtm) ? gtm : null;
  return (
    <>
      {g && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${g}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${g}');`}</Script>
        </>
      )}
      {t && (
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${t}');`}</Script>
      )}
    </>
  );
}

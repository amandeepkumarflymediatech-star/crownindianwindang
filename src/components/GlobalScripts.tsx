import * as cheerio from "cheerio";
import type { GlobalTrackingSettings } from "@/lib/cms-types";

function renderHtmlSnippet(html: string | undefined, keyPrefix: string, allowHeadTagsOnly: boolean) {
  const trimmed = html?.trim();
  if (!trimmed) return null;

  const $ = cheerio.load(trimmed, null, false);
  const nodes: React.ReactNode[] = [];

  $("*").each((idx, el) => {
    if (!("tagName" in el) || !el.tagName) return;
    // Only process top-level elements to avoid duplicating nested children
    if (el.parent && el.parent.type !== "root") return;

    const tag = el.tagName.toLowerCase();
    const attribs = el.attribs || {};
    const props: Record<string, string | boolean> = {};

    for (const [k, v] of Object.entries(attribs)) {
      if (k === "class") props.className = v;
      else if (k === "async" || k === "defer" || k === "nomodule") props[k] = true;
      else if (k === "crossorigin") props.crossOrigin = v || "anonymous";
      else if (k === "referrerpolicy") props.referrerPolicy = v;
      else if (k === "http-equiv") props.httpEquiv = v;
      else props[k] = v;
    }

    const inner = $(el).html() || "";

    if (tag === "meta") {
      nodes.push(<meta key={`${keyPrefix}-meta-${idx}`} {...props} />);
    } else if (tag === "link") {
      nodes.push(<link key={`${keyPrefix}-link-${idx}`} {...props} />);
    } else if (tag === "script") {
      if (inner.trim()) {
        nodes.push(
          <script
            key={`${keyPrefix}-script-${idx}`}
            {...props}
            dangerouslySetInnerHTML={{ __html: inner }}
          />
        );
      } else {
        nodes.push(<script key={`${keyPrefix}-script-${idx}`} {...props} />);
      }
    } else if (tag === "style") {
      nodes.push(
        <style
          key={`${keyPrefix}-style-${idx}`}
          {...props}
          dangerouslySetInnerHTML={{ __html: inner }}
        />
      );
    } else if (tag === "noscript") {
      nodes.push(
        <noscript
          key={`${keyPrefix}-noscript-${idx}`}
          dangerouslySetInnerHTML={{ __html: inner }}
        />
      );
    } else if (!allowHeadTagsOnly) {
      nodes.push(
        <div
          key={`${keyPrefix}-raw-${idx}`}
          dangerouslySetInnerHTML={{ __html: $.html(el) }}
        />
      );
    }
  });

  return nodes.length > 0 ? <>{nodes}</> : null;
}

export function GlobalHeadScripts({ tracking }: { tracking?: GlobalTrackingSettings }) {
  if (!tracking) return null;
  const gtmId = tracking.gtmId?.trim();
  const gaId = tracking.gaMeasurementId?.trim();
  const pixelId = tracking.metaPixelId?.trim();
  const googleVerif = tracking.googleSiteVerification?.trim();
  const bingVerif = tracking.bingSiteVerification?.trim();

  const validGtm = gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId) ? gtmId : "";
  const validGa = gaId && /^(G|UA|AW)-[A-Z0-9-]+$/i.test(gaId) ? gaId : "";
  const validPixel = pixelId && /^\d+$/.test(pixelId) ? pixelId : "";

  return (
    <>
      {googleVerif && <meta name="google-site-verification" content={googleVerif} />}
      {bingVerif && <meta name="msvalidate.01" content={bingVerif} />}

      {validGtm && (
        <script
          key="global-gtm-head"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${validGtm}');`,
          }}
        />
      )}

      {validGa && (
        <>
          <script
            key="global-ga-src"
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${validGa}`}
          />
          <script
            key="global-ga-init"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${validGa}');`,
            }}
          />
        </>
      )}

      {validPixel && (
        <>
          <script
            key="global-fbq-init"
            dangerouslySetInnerHTML={{
              __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${validPixel}');fbq('track','PageView');`,
            }}
          />
          <noscript key="global-fbq-noscript">
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${validPixel}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        </>
      )}

      {renderHtmlSnippet(tracking.customHeadHtml, "custom-head", true)}
    </>
  );
}

export function GlobalBodyStartScripts({ tracking }: { tracking?: GlobalTrackingSettings }) {
  if (!tracking) return null;
  const gtmId = tracking.gtmId?.trim();
  const validGtm = gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId) ? gtmId : "";

  return (
    <>
      {validGtm && (
        <noscript key="global-gtm-noscript">
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${validGtm}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
      )}
      {renderHtmlSnippet(tracking.customBodyStartHtml, "custom-body-start", false)}
    </>
  );
}

export function GlobalFooterScripts({ tracking }: { tracking?: GlobalTrackingSettings }) {
  if (!tracking) return null;
  return renderHtmlSnippet(tracking.customFooterHtml, "custom-footer", false);
}

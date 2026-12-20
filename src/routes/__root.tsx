import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from "@tanstack/react-router";
import { useEffect } from "react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "remixicon/fonts/remixicon.css";
import siteCss from "../styles/site.css?url";
import type { RouterContext } from "../router";
import { CLARITY_ID, GA4_ID, isProdHumanBrowser } from "../lib/telemetry";

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "HireKittiwake — 2026 ATS, Recruiting CRM & Hiring Software Pricing" },
      {
        name: "description",
        content:
          "Compare verified 2026 USD pricing and active open-source recruiting tools across ATS, agency CRM, sourcing, skills assessments, and interview ops.",
      },
    ],
    links: [{ rel: "stylesheet", href: siteCss }],
  }),
  component: RootLayout,
});

function RootLayout() {
  const ctx = Route.useRouteContext();
  const locale = ctx.getLocale();
  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!isProdHumanBrowser()) return;
    if (!document.querySelector(`script[data-ga="${GA4_ID}"]`)) {
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
      s.dataset.ga = GA4_ID;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function (...args: unknown[]) {
        window.dataLayer!.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", GA4_ID);
    }
    if (!document.querySelector(`script[data-clarity="${CLARITY_ID}"]`)) {
      const c = document.createElement("script");
      c.async = true;
      c.dataset.clarity = CLARITY_ID;
      c.text = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${CLARITY_ID}");`;
      document.head.appendChild(c);
    }
  }, []);

  return (
    <html lang={locale === "zh" ? "zh-CN" : locale === "zh-tw" ? "zh-TW" : locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <a href="#main" className="hk-skip">Skip to main content</a>
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}

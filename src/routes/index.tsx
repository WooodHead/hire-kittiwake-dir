import { createFileRoute } from "@tanstack/react-router";
import { DirectoryView, SiteFooter, SiteHeader } from "../components/directory";
import { getMessagesSync, loadMessages, normalizeLocale } from "../lib/i18n";
import { buildMultilingualHeadLinks } from "../lib/i18n-prefix-seo";

const ORIGIN = "https://hirekittiwake.windseed.app";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const locale = normalizeLocale(context.getLocale());
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale || "en";
    const m = loaderData?.messages || getMessagesSync("en");
    return {
      meta: [
        { title: `${m.brand} — ${m.heroTitle}` },
        { name: "description", content: m.heroSubtitle },
      ],
      links: buildMultilingualHeadLinks(ORIGIN, "/", locale),
    };
  },
  component: IndexPage,
});

function IndexPage() {
  const { locale, messages } = Route.useLoaderData();
  return (
    <>
      <SiteHeader locale={locale} barePath="/" m={messages} />
      <DirectoryView locale={locale} m={messages} />
      <SiteFooter locale={locale} barePath="/" m={messages} />
    </>
  );
}

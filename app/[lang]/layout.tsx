import type { Metadata } from "next"
import { Anonymous_Pro, Manrope } from "next/font/google"
import { notFound } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { getDictionary, isLang, LANGS } from "@/content/dictionaries"
import { SITE } from "@/lib/site"
import "../globals.css"

// Twee families, meer niet. Manrope draagt alles wat je leest.
const sans = Manrope({
  variable: "--font-sans-face",
  subsets: ["latin"],
  display: "swap",
})

// Alleen voor bijschriften, nummers en labels. Klein en spaarzaam.
const mono = Anonymous_Pro({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
})

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const dict = getDictionary(lang)

  return {
    metadataBase: new URL(SITE.url),
    title: { default: dict.meta.title, template: `%s — ${SITE.name}` },
    description: dict.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: {
        ...Object.fromEntries(LANGS.map((l) => [l, `/${l}`])),
        // Voor bezoekers wier taal geen van beide is. Zonder x-default kiest
        // Google zelf een variant, en dat is niet altijd de Nederlandse.
        "x-default": "/nl",
      },
    },
    // Bewust geen title, description of url: elke pagina erft dit blok, en dan
    // toont een gedeeld cv de homepage. Next vult titel en tekst per pagina in;
    // het adres staat al in canonical. Het plaatje is opengraph-image.jpg.
    openGraph: {
      siteName: SITE.name,
      locale: lang === "nl" ? "nl_NL" : "en_US",
      type: "website",
    },
  }
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const dict = getDictionary(lang)

  return (
    // suppressHydrationWarning: het script hieronder zet data-theme op <html>
    // voordat React hydrateert.
    <html
      lang={lang}
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Draait tijdens het parsen, vóór de eerste paint: zonder dit ziet
            wie donker koos eerst een flits licht. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`,
          }}
        />
      </head>
      <body>
        {/* Eerste tabstop van de pagina. Blijft buiten beeld tot hij focus
            krijgt, en springt dan in zicht. */}
        <a
          href="#inhoud"
          className="label-caps sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:!text-paper"
        >
          {dict.nav.skip}
        </a>
        {children}
        <SiteFooter dict={dict} />
      </body>
    </html>
  )
}

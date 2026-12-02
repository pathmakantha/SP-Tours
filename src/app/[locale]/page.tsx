import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { FaqItem } from "@/components/faq-item";
import { HeroSearch } from "@/components/hero-search";
import { TripPlanner } from "@/components/trip-planner";
import { ToneScope } from "@/components/motion/tone-scope";
import { RevealText, Stagger } from "@/components/motion/reveal-text";
import { HeroCinematic } from "@/components/home/hero-cinematic";
import { DestinationRail } from "@/components/home/destination-rail";
import { WhyExpand } from "@/components/home/why-expand";
import { SmartMatch } from "@/components/home/smart-match";
import { StarterStack } from "@/components/home/starter-stack";
import { HowPinned } from "@/components/home/how-pinned";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_TEL,
  WHATSAPP_NUMBER,
} from "@/lib/config";
import { FAQ, destList } from "@/lib/site-data";
import { waSimpleHref } from "@/lib/trip-planner";
import type { Locale } from "@/i18n/routing";

const SECTION = "px-[clamp(14px,3vw,40px)] pt-[clamp(72px,10vh,120px)]";
const KICKER = "text-sm font-bold text-accent";
const H2 =
  "text-[clamp(32px,4.6vw,68px)] leading-[1] font-extrabold tracking-[-0.04em]";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  const locale = rawLocale as Locale;
  const t = await getTranslations("site");
  const tm = await getTranslations("motion");
  const waSimple = waSimpleHref(WHATSAPP_NUMBER, { waSimple: t("waSimple") });
  const dests = destList(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": "#sptours",
        name: "SP Tours",
        description:
          "Private, custom tours across Sri Lanka with local driver-guides: cultural triangle, hill country, wildlife safaris and south coast beaches.",
        areaServed: { "@type": "Country", name: "Sri Lanka" },
        address: {
          "@type": "PostalAddress",
          addressCountry: "LK",
          addressLocality: "Colombo",
        },
        availableLanguage: ["en", "de", "fr", "ru", "zh"],
        priceRange: "$$",
        openingHours: "Mo-Su 00:00-24:00",
      },
      {
        "@type": "TouristTrip",
        name: "Custom Sri Lanka Journey",
        touristType: ["Culture", "Wildlife", "Beach", "Adventure"],
        provider: { "@id": "#sptours" },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({
          "@type": "Question",
          name: f.q[locale],
          acceptedAnswer: { "@type": "Answer", text: f.a[locale] },
        })),
      },
    ],
  };

  const steps = [
    ["h1t", "h1b"],
    ["h2t", "h2b"],
    ["h3t", "h3b"],
  ] as const;

  const whys = [
    ["why1k", "why1t", "why1b"],
    ["why2k", "why2t", "why2b"],
    ["why3k", "why3t", "why3b"],
    ["why4k", "why4t", "why4b"],
  ] as const;

  const reviews = [
    ["tst1", "tst1m", "Hanna & Jonas, Berlin"],
    ["tst2", "tst2m", "Ravi S., Singapore"],
    ["tst3", "tst3m", "Yulia & Artem, Moscow"],
  ] as const;

  const contactRow =
    "flex min-h-14 items-center justify-between gap-3 rounded-xl px-4.5 text-ink hover:text-ink";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader />
      <ToneScope id="top" className="transition-none">
        <HeroCinematic
          kicker={t("heroKicker")}
          lineA={t("heroL1")}
          strike={t("heroL2")}
          lineB={t("heroL3")}
          body={t("heroBody")}
          scrollLabel={tm("scroll")}
          search={<HeroSearch />}
          trust={
            <>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="tracking-[1px] text-star">
                  ★★★★★
                </span>
                <strong className="font-bold text-ink">{t("trustRating")}</strong>
              </li>
              <li>{t("trustReviews")}</li>
              <li>{t("trustLicensed")}</li>
              <li>{t("trustNoDeposit")}</li>
            </>
          }
        />

        <DestinationRail
          dests={dests}
          kicker={t("regKicker")}
          heading={t("toursH")}
          exploreAll={t("exploreAll")}
        />

        <WhyExpand
          heading={`${t("whyL1")} ${t("whyL2")}${t("whyL3")}`}
          body={t("whyBody")}
          caption={t("whyCaption")}
          points={whys.map(([k, ti, b]) => ({ key: t(k), title: t(ti), body: t(b) }))}
        />

        <SmartMatch />

        <StarterStack />

        <TripPlanner />

        <HowPinned
          heading={t("howH")}
          steps={steps.map(([ti, b]) => ({ title: t(ti), body: t(b) }))}
        />

        {/* Testimonials */}
        <section aria-labelledby="tst-h" data-tone="base" className={SECTION}>
          <div className="mx-auto max-w-[1240px]">
            <RevealText id="tst-h" className={`max-w-[18ch] ${H2}`}>
              {t("tstH")}
            </RevealText>
            <Stagger className="mt-9 grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-4.5">
              {reviews.map(([q, meta, who]) => (
                <figure
                  key={q}
                  className="flex flex-col gap-4 rounded-[22px] border border-line bg-surface p-7 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-36px_var(--shadow)]"
                >
                  <span
                    aria-hidden="true"
                    className="text-[15px] tracking-[2px] text-star"
                  >
                    ★★★★★
                  </span>
                  <blockquote className="text-[16.5px] leading-[1.6]">
                    {t(q)}
                  </blockquote>
                  <figcaption className="mt-auto flex items-center gap-3 border-t border-line pt-4">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-accent-soft text-base font-extrabold text-accent"
                    >
                      {who.charAt(0)}
                    </span>
                    <span className="block text-sm">
                      <strong className="block font-bold">{who}</strong>
                      <span className="text-ink/58">{t(meta)}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </Stagger>
          </div>
        </section>

        {/* FAQ + direct contact */}
        <section id="faq" aria-labelledby="faq-h" data-tone="base" className={SECTION}>
          <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] items-start gap-[clamp(28px,4vw,64px)]">
            <div>
              <p className={KICKER}>{t("faqK")}</p>
              <RevealText id="faq-h" className={`mt-2 max-w-[16ch] ${H2}`}>
                {t("faqH")}
              </RevealText>
              <div className="mt-7 flex flex-col gap-2.5">
                <a
                  href={waSimple}
                  target="_blank"
                  rel="noopener"
                  className={`${contactRow} bg-accent-soft`}
                >
                  <span className="font-bold">WhatsApp</span>
                  <span className="text-sm text-ink/72">+{WHATSAPP_NUMBER}</span>
                </a>
                <a
                  href={`tel:${CONTACT_TEL}`}
                  className={`${contactRow} bg-bg-alt`}
                >
                  <span className="font-bold">{t("contactPhone")}</span>
                  <span className="text-sm text-ink/72">{CONTACT_PHONE}</span>
                </a>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className={`${contactRow} bg-bg-alt`}
                >
                  <span className="font-bold">{t("contactEmail")}</span>
                  <span className="text-sm text-ink/72">{CONTACT_EMAIL}</span>
                </a>
              </div>
            </div>
            <div className="flex flex-col">
              {FAQ.map((f) => (
                <FaqItem
                  key={f.q.en}
                  question={f.q[locale]}
                  answer={f.a[locale]}
                />
              ))}
            </div>
          </div>
        </section>
      </ToneScope>
      <SiteFooter />
      <WhatsAppFloat href={waSimple} />
    </>
  );
}

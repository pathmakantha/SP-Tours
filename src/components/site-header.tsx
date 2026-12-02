import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { HeaderShell } from "@/components/header-shell";
import { LanguageSwitcher } from "@/components/language-switcher";
import { MobileMenu } from "@/components/mobile-menu";
import { MegaMenu } from "@/components/mega-menu";
import { Magnetic } from "@/components/motion/magnetic";
import { ThemeToggle } from "@/components/theme-toggle";
import { WHATSAPP_NUMBER } from "@/lib/config";
import { daysLabel, waSimpleHref, type SiteStrings } from "@/lib/trip-planner";
import { destList, PACES, STARTERS } from "@/lib/site-data";
import type { Locale } from "@/i18n/routing";

/** Trip shapes offered in the mega-menu, shortest to longest. */
const MENU_SHAPES = ["mix5", "wild7", "classic10", "honeymoon12"];

const NAV_CLASS =
  "relative flex min-h-11 items-center text-[15px] font-medium text-ink/72 transition-colors hover:text-ink after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 hover:after:origin-left hover:after:scale-x-100";

/** The gold sun-over-horizon mark used in the header and footer. */
export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <span
      className="relative block flex-none rounded-full bg-gold"
      style={{ width: size, height: size }}
    >
      <span className="absolute inset-x-[-4px] top-[64%] h-0.5 bg-bg" />
    </span>
  );
}

export async function SiteHeader() {
  const t = await getTranslations("site");
  const locale = (await getLocale()) as Locale;
  const T = ((await getMessages()) as unknown as { site: SiteStrings }).site;
  const waHref = waSimpleHref(WHATSAPP_NUMBER, {
    waSimple: t("waSimple"),
  });

  const dests = destList(locale).map((d) => ({
    slug: d.slug,
    href: d.href,
    short: d.short,
    tagline: d.tagline,
    region: d.region,
    photo: d.photo,
  }));
  const shapes = MENU_SHAPES.map((id) => STARTERS.find((s) => s.id === id))
    .filter((s) => s !== undefined)
    .map((s) => ({
      id: s.id,
      name: s.name[locale],
      meta: `${daysLabel(s.days, locale, T)} · ${(PACES.find((p) => p.id === s.pace) ?? PACES[1]).label[locale]}`,
    }));

  const links = [
    { href: "/#destinations", label: t("navDest") },
    { href: "/tours", label: t("navTours") },
    { href: "/#planner", label: t("navPlanner") },
    { href: "/about", label: t("navAbout") },
    { href: "/#faq", label: "FAQ" },
  ];

  return (
    <HeaderShell>
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-[clamp(14px,3vw,40px)] py-3.5 transition-[padding] duration-500 group-data-[scrolled=true]:py-2.5">
        <Link
          href="/"
          className="flex flex-none items-center gap-2.5 text-ink hover:text-ink"
        >
          <BrandMark />
          <span className="text-[19px] font-extrabold tracking-[-0.02em]">
            SP Tours
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-[clamp(18px,2.2vw,32px)] min-[1000px]:flex"
        >
          <MegaMenu
            label={t("navDest")}
            dests={dests}
            shapes={shapes}
            allLabel={t("exploreAll")}
            allHref="/tours"
            destsHeading={t("toursH")}
            shapesHeading={t("startersK")}
          />
          {links.slice(1).map((link) => (
            <Link key={link.href} href={link.href} className={NAV_CLASS}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Magnetic className="hidden min-[1000px]:inline-flex" strength={0.25}>
            <a
              href={waHref}
              target="_blank"
              rel="noopener"
              className="flex h-10 items-center gap-2 rounded-full bg-accent px-4.5 text-sm font-semibold text-accent-ink transition-[filter] hover:text-accent-ink hover:brightness-110"
            >
              <span className="h-[7px] w-[7px] rounded-full bg-accent-ink/90" aria-hidden="true" />
              {t("navWa")}
            </a>
          </Magnetic>
          <MobileMenu
            links={links}
            waHref={waHref}
            waLabel={t("navWa")}
            openLabel={t("menuOpen")}
            closeLabel={t("menuClose")}
          />
        </div>
      </div>
    </HeaderShell>
  );
}

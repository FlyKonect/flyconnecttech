import type { CSSProperties } from "react";

import { getSiteContent } from "@/lib/site-content-cache";
import { hostOf, type SitePartner } from "@/lib/site-content";

/**
 * Our partners on the website, from the Website content screen. Both
 * sections are hidden while no partner is shown. The motion is in
 * globals.css ("Our partners"); it stops for visitors who ask for less.
 *
 * Home: a slim strip of logos moving slowly to the left, grey until
 * pointed at, paused on hover or keyboard focus.
 * About Us: a card per partner with a gold light running round its border.
 */

/** Enough logos in each half of the strip to fill a wide screen. */
const PER_HALF = 8;
/** Seconds per logo, so the speed stays the same however many there are. */
const SECONDS_PER_LOGO = 4.5;

/**
 * A logo from the backend. Its size is unknown, so a plain img. The strip
 * loads its logos at once (they slide in from the side); cards lazily.
 */
function Logo({
  partner,
  className,
  decorative = false,
  lazy = true,
}: {
  partner: SitePartner;
  className: string;
  decorative?: boolean;
  lazy?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- uploaded logos of any size, from the backend
    <img
      src={partner.logoUrl}
      alt={decorative ? "" : partner.name}
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
      className={className}
    />
  );
}

const newTab = <span className="sr-only"> (opens in a new tab)</span>;

/** Home, after the featured project: the moving strip. */
export async function PartnersStrip() {
  const { partners } = await getSiteContent();
  if (partners.length === 0) return null;

  // The strip moves by half its length and starts again, so both halves
  // must be the same. Only the first set is read out and reached by Tab;
  // the copies are pictures only.
  const copies = Math.max(1, Math.ceil(PER_HALF / partners.length));
  const half = Array.from({ length: copies }, (_, copy) => copy).flatMap(
    (copy) => partners.map((partner) => ({ partner, copy })),
  );
  const track = [...half, ...half.map((item) => ({ ...item, copy: -1 }))];
  const speed = `${half.length * SECONDS_PER_LOGO}s`;

  return (
    <section
      aria-labelledby="partners-heading"
      className="border-y border-[#E8EDF4] bg-white py-[clamp(40px,5vw,56px)]"
    >
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-12 gap-y-5 px-[clamp(20px,4vw,40px)]">
        <div className="min-w-0 flex-[0_0_220px]">
          <h2
            id="partners-heading"
            className="text-[13px] font-semibold tracking-[0.08em] text-gold-text uppercase"
          >
            Our partners
          </h2>
          <p className="mt-2 text-[15px] leading-[1.45] font-semibold text-[#23324F]">
            Companies we build and grow with
          </p>
        </div>
        <div className="partner-lane min-w-0 flex-[1_1_600px] overflow-hidden [mask-image:linear-gradient(90deg,transparent_0,#000_9%,#000_91%,transparent_100%)]">
          <ul
            className="partner-track flex w-max items-center gap-20 py-3"
            style={{ "--partner-speed": speed } as CSSProperties}
          >
            {track.map(({ partner, copy }, index) => {
              const real = copy === 0;
              return (
                <li
                  key={`${index}-${partner.id}`}
                  aria-hidden={real ? undefined : true}
                  className="flex h-14 flex-none items-center"
                >
                  <a
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={real ? undefined : -1}
                    className="partner-logo inline-flex rounded-md focus-visible:outline-3 focus-visible:outline-offset-[6px] focus-visible:outline-gold"
                  >
                    <Logo
                      partner={partner}
                      decorative={!real}
                      lazy={false}
                      className="block h-10 w-auto max-w-[260px] object-contain"
                    />
                    {real ? newTab : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** About Us, after "How we work": a card per partner. */
export async function PartnersCards() {
  const { partners } = await getSiteContent();
  if (partners.length === 0) return null;

  return (
    <section
      aria-labelledby="partner-cards-heading"
      className="border-y border-[#E8EDF4] bg-[#F6F9FF] py-[clamp(64px,8vw,112px)]"
    >
      <div className="mx-auto max-w-[1240px] px-[clamp(20px,4vw,40px)]">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="text-sm font-semibold text-gold-text">Our partners</p>
          <h2
            id="partner-cards-heading"
            className="mt-3 font-heading text-[clamp(32px,4vw,48px)] leading-[1.08] font-bold tracking-[-0.03em]"
          >
            The companies we work alongside.
          </h2>
        </div>
        <ul className="mt-12 flex flex-wrap justify-center gap-6">
          {partners.map((partner) => (
            <li
              key={partner.id}
              className="partner-rise flex max-w-[580px] min-w-0 flex-[1_1_360px]"
            >
              <PartnerCard partner={partner} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PartnerCard({ partner }: { partner: SitePartner }) {
  return (
    <article className="partner-card relative flex w-full overflow-hidden rounded-[22px] bg-[#E1E8F2] p-[1.5px]">
      <div
        aria-hidden="true"
        className="partner-sweep absolute top-1/2 left-1/2 -mt-[100%] -ml-[100%] aspect-square w-[200%]"
        style={{
          background:
            "conic-gradient(from 0deg, rgba(211,175,52,0) 0deg, rgba(211,175,52,0) 250deg, #D3AF34 320deg, #F3DC8A 345deg, rgba(211,175,52,0) 360deg)",
        }}
      />
      <div className="relative flex w-full flex-col rounded-[20.5px] bg-white p-[clamp(24px,3vw,36px)]">
        <div className="flex min-h-[60px] items-center justify-between gap-4">
          <Logo
            partner={partner}
            className="h-[46px] w-auto max-w-[75%] object-contain object-left"
          />
          <span className="flex-none rounded-full bg-[rgba(211,175,52,0.16)] px-3 py-[5px] text-xs font-bold text-[#6B5A1B]">
            Partner
          </span>
        </div>
        <h3 className="sr-only">{partner.name}</h3>
        {partner.tagline ? (
          <p className="mt-7 text-sm font-semibold text-gold-text">
            {partner.tagline}
          </p>
        ) : null}
        {partner.description ? (
          <p
            className={`${partner.tagline ? "mt-2" : "mt-7"} text-[17px] leading-[1.6] text-[#3E4C66]`}
          >
            {partner.description}
          </p>
        ) : null}
        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between gap-3 border-t border-[#E8EDF4] pt-4">
            <a
              href={partner.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-md text-[15px] font-semibold text-gold-text no-underline hover:text-[#6B5A1B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Visit website
              <span className="sr-only"> of {partner.name}</span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
              </svg>
              {newTab}
            </a>
            <span className="truncate text-sm text-[#5B6B88]">
              {hostOf(partner.websiteUrl).replace(/^www\./, "")}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

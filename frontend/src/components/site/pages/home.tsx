/**
 * Home page, section by section.
 *
 * Converted from design/source/website-Light.dc.html, keeping its
 * copy, order, colours and spacing. Edit it like any other component.
 */
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { DemoButton } from "@/components/site/demo/demo-button";
import { LiveProjectLink } from "@/components/site/live-project-link";
import { PartnersStrip } from "@/components/site/partners";
import { TestimonialCard } from "@/components/site/testimonial-card";
import { QuoteForm } from "@/components/site/forms/quote-form";
import { techStack } from "@/components/site/tech-stack";
import { contactEmail, contactEmailHref } from "@/lib/contact";
import { getSiteContent } from "@/lib/site-content-cache";
import { routes } from "@/lib/routes";

export function HomePage() {
  return (
    <div className="design-page">
      <HeroSection />
      <TechStackSection />
      <WhatWeDoSection />
      <ACompleteTravelBookingSection />
      <PartnersStrip />
      <WhatOurClientsSaySection />
      <TechStack2Section />
    </div>
  );
}

function HeroSection() {
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(90% 120% at 88% 0%, #0C3584 0%, #021A54 52%, #01123D 100%)",
      }}
    >
      <Image
        src="/images/route-map.svg"
        alt=""
        aria-hidden="true"
        width={1440}
        height={528}
        unoptimized
        // The biggest thing in view: load it straight away.
        loading="eager"
        fetchPriority="high"
        style={{
          position: "absolute",
          left: "50%",
          top: "clamp(60px, 8vw, 120px)",
          width: "max(1400px, 130%)",
          maxWidth: "none",
          transform: "translateX(-30%)",
          opacity: "0.3",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "relative",
          maxWidth: "1240px",
          margin: "0 auto",
          padding:
            "clamp(48px, 8vw, 104px) clamp(20px, 4vw, 40px) clamp(56px, 8vw, 112px)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "clamp(48px, 6vw, 72px)",
        }}
      >
        <div style={{ flex: "1 1 480px", minWidth: "0" }}>
          <p
            style={{
              margin: "0",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 12px",
              borderRadius: "999px",
              background: "rgba(211,175,52,0.14)",
              border: "1px solid rgba(211,175,52,0.4)",
              color: "#D3AF34",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            {"We design, develop & integrate"}
          </p>
          <h1
            style={{
              margin: "22px 0 0",
              fontFamily: "var(--font-heading)",
              fontSize: "clamp(40px, 5.4vw, 72px)",
              lineHeight: "1.03",
              letterSpacing: "-0.035em",
              fontWeight: "700",
              color: "#FFFFFF",
            }}
          >
            Your Business Idea. Our Technology.{" "}
            <span style={{ color: "#D3AF34" }}>One Powerful Solution.</span>
          </h1>
          <p
            style={{
              margin: "24px 0 0",
              maxWidth: "540px",
              fontSize: "clamp(17px, 1.5vw, 19px)",
              lineHeight: "1.6",
              color: "#C5D0EA",
            }}
          >
            We design, develop and integrate custom digital products, travel
            booking platforms, and business management systems that help
            companies scale.
          </p>
          <div
            style={{
              marginTop: "34px",
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <Link
              href={routes.solutions}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                height: "52px",
                padding: "0 24px",
                borderRadius: "10px",
                background: "#D3AF34",
                color: "#021A54",
                fontSize: "16px",
                fontWeight: "600",
                textDecoration: "none",
              }}
            >
              Explore Our Solutions
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
            <Link
              href={routes.contact}
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: "52px",
                padding: "0 24px",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.32)",
                color: "#FFFFFF",
                fontSize: "16px",
                fontWeight: "600",
                textDecoration: "none",
              }}
            >
              Start Your Project
            </Link>
          </div>
          <div
            style={{
              marginTop: "36px",
              display: "flex",
              flexWrap: "wrap",
              gap: "10px 24px",
              fontSize: "14px",
              color: "#C5D0EA",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#D3AF34"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Live Amadeus booking platform shipped
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#D3AF34"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Design to deployment, one team
            </span>
          </div>
        </div>
        <div
          style={{
            flex: "1 1 520px",
            minWidth: "0",
            position: "relative",
            padding: "0 0 0 clamp(0px, 4vw, 56px)",
          }}
        >
          <div
            style={{
              position: "relative",
              background: "#FFFFFF",
              border: "1px solid #E1E8F2",
              borderRadius: "16px",
              boxShadow:
                "0 40px 80px -24px rgba(0,5,22,0.6), 0 10px 24px -10px rgba(0,5,22,0.4)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                padding: "16px 20px",
                borderBottom: "1px solid #EEF2F7",
              }}
            >
              <p style={{ margin: "0", fontSize: "15px", fontWeight: "600" }}>
                Bookings overview
              </p>
              <span style={{ fontSize: "12px", color: "#5A6882" }}>
                This week
              </span>
            </div>
            <div
              style={{
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "18px",
              }}
            >
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <div
                  style={{
                    flex: "1 1 110px",
                    padding: "14px",
                    borderRadius: "12px",
                    background: "#F6F9FF",
                  }}
                >
                  <p
                    style={{ margin: "0", fontSize: "12px", color: "#5A6882" }}
                  >
                    Bookings
                  </p>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontFamily: "var(--font-heading)",
                      fontSize: "24px",
                      fontWeight: "700",
                    }}
                  >
                    186
                  </p>
                </div>
                <div
                  style={{
                    flex: "1 1 110px",
                    padding: "14px",
                    borderRadius: "12px",
                    background: "#F6F9FF",
                  }}
                >
                  <p
                    style={{ margin: "0", fontSize: "12px", color: "#5A6882" }}
                  >
                    Revenue
                  </p>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontFamily: "var(--font-heading)",
                      fontSize: "24px",
                      fontWeight: "700",
                    }}
                  >
                    £71.4k
                  </p>
                </div>
                <div
                  style={{
                    flex: "1 1 110px",
                    padding: "14px",
                    borderRadius: "12px",
                    background: "#F6F9FF",
                  }}
                >
                  <p
                    style={{ margin: "0", fontSize: "12px", color: "#5A6882" }}
                  >
                    Agents active
                  </p>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontFamily: "var(--font-heading)",
                      fontSize: "24px",
                      fontWeight: "700",
                    }}
                  >
                    12
                  </p>
                </div>
              </div>
              <div
                aria-hidden="true"
                style={{
                  height: "96px",
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "8px",
                  padding: "0 4px",
                  borderBottom: "1px solid #EEF2F7",
                }}
              >
                <div
                  style={{
                    flex: "1",
                    height: "40%",
                    borderRadius: "4px 4px 0 0",
                    background: "#DCE6F7",
                  }}
                />
                <div
                  style={{
                    flex: "1",
                    height: "55%",
                    borderRadius: "4px 4px 0 0",
                    background: "#DCE6F7",
                  }}
                />
                <div
                  style={{
                    flex: "1",
                    height: "48%",
                    borderRadius: "4px 4px 0 0",
                    background: "#DCE6F7",
                  }}
                />
                <div
                  style={{
                    flex: "1",
                    height: "72%",
                    borderRadius: "4px 4px 0 0",
                    background: "#DCE6F7",
                  }}
                />
                <div
                  style={{
                    flex: "1",
                    height: "64%",
                    borderRadius: "4px 4px 0 0",
                    background: "#DCE6F7",
                  }}
                />
                <div
                  style={{
                    flex: "1",
                    height: "88%",
                    borderRadius: "4px 4px 0 0",
                    background: "#D3AF34",
                  }}
                />
                <div
                  style={{
                    flex: "1",
                    height: "60%",
                    borderRadius: "4px 4px 0 0",
                    background: "#DCE6F7",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  fontSize: "13px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    padding: "10px 0",
                  }}
                >
                  <span style={{ fontWeight: "600" }}>FC-10482</span>
                  <span style={{ color: "#3E4C66" }}>LHR → JFK</span>
                  <span
                    style={{
                      padding: "3px 9px",
                      borderRadius: "999px",
                      background: "#E7F6EC",
                      color: "#166534",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    Confirmed
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    padding: "10px 0",
                    borderTop: "1px solid #EEF2F7",
                  }}
                >
                  <span style={{ fontWeight: "600" }}>FC-10481</span>
                  <span style={{ color: "#3E4C66" }}>MAN → DXB</span>
                  <span
                    style={{
                      padding: "3px 9px",
                      borderRadius: "999px",
                      background: "#FEF3E2",
                      color: "#9A3412",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    On hold
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    padding: "10px 0",
                    borderTop: "1px solid #EEF2F7",
                  }}
                >
                  <span style={{ fontWeight: "600" }}>FC-10479</span>
                  <span style={{ color: "#3E4C66" }}>LGW → IST</span>
                  <span
                    style={{
                      padding: "3px 9px",
                      borderRadius: "999px",
                      background: "rgba(211,175,52,0.13)",
                      color: "#846E21",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    Ticketed
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="contents max-site:hidden">
            <div
              style={{
                position: "absolute",
                left: "-8px",
                bottom: "-48px",
                width: "210px",
                padding: "14px",
                background: "#FFFFFF",
                border: "1px solid #E1E8F2",
                borderRadius: "22px",
                boxShadow: "0 28px 56px -16px rgba(0,5,22,0.6)",
              }}
            >
              <p style={{ margin: "0", fontSize: "11px", color: "#5A6882" }}>
                London → New York
              </p>
              <p
                style={{
                  margin: "8px 0 0",
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "var(--font-heading)",
                  fontSize: "18px",
                  fontWeight: "700",
                }}
              >
                <span>09:30</span>
                <span>12:35</span>
              </p>
              <p
                style={{
                  margin: "2px 0 0",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "11px",
                  color: "#5A6882",
                }}
              >
                <span>LHR</span>
                <span>8h 05m · Direct</span>
                <span>JFK</span>
              </p>
              <div
                style={{
                  marginTop: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontSize: "18px",
                    fontWeight: "700",
                  }}
                >
                  £486
                </span>
                <span
                  style={{
                    padding: "7px 14px",
                    borderRadius: "8px",
                    background: "#D3AF34",
                    color: "#021A54",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                >
                  Select
                </span>
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                right: "-16px",
                top: "-28px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px 16px",
                background: "#FFFFFF",
                border: "1px solid #E1E8F2",
                borderRadius: "14px",
                boxShadow: "0 24px 48px -14px rgba(0,5,22,0.55)",
              }}
            >
              <span
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#E7F6EC",
                  color: "#166534",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <span>
                <span
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  Payment received
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "#5A6882",
                  }}
                >
                  £1,284.00 · via Stripe
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TechStackSection() {
  return (
    <section style={{ padding: "clamp(40px, 5vw, 56px) 0" }}>
      <div
        style={{
          maxWidth: "1240px",
          margin: "0 auto",
          padding: "0 clamp(20px, 4vw, 40px)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "20px 40px",
        }}
      >
        <p
          style={{
            margin: "0",
            maxWidth: "220px",
            fontSize: "14px",
            fontWeight: "600",
            lineHeight: "1.45",
            color: "#23324F",
          }}
        >
          {"Trusted technology & development expertise"}
        </p>
        <div
          style={{
            flex: "1 1 600px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "14px 32px",
          }}
        >
          {techStack.map((t) => (
            <span
              key={t.label}
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "19px",
                fontWeight: "600",
                letterSpacing: "-0.01em",
                color: "#69768F",
              }}
            >
              {t.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * The four services in one row of cards, each linking to its own page.
 * It replaces the four long showcases Home had, which repeated those pages
 * (the client asked for a shorter Home). The words come from them.
 */
const WHAT_WE_DO: {
  title: string;
  text: string;
  link: string;
  href: string;
  icon: ReactNode;
  specialty?: boolean;
}[] = [
  {
    title: "Travel technology",
    text: "Booking platforms that sell: Amadeus and Sabre integration, flight booking websites, agency and hotel booking systems.",
    link: "Explore travel technology",
    href: routes.travel,
    specialty: true,
    icon: (
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    ),
  },
  {
    title: "Websites & custom software",
    text: "A brand-new site, a redesign, or software that replaces spreadsheets, built to fit your process.",
    link: "Explore website development",
    href: routes.websiteDevelopment,
    icon: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </>
    ),
  },
  {
    title: "UI/UX design",
    text: "User flows and a clickable Figma prototype first, so decisions are made early, when they are cheap to change.",
    link: "Explore UI/UX design",
    href: routes.uiUxDesign,
    icon: (
      <>
        <path d="M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z" />
        <path d="m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18" />
        <path d="m2.3 2.3 7.286 7.286" />
        <circle cx="11" cy="11" r="2" />
      </>
    ),
  },
  {
    title: "API integrations",
    text: "GDS providers, payment gateways, CRMs and custom APIs, connected securely and kept in sync.",
    link: "Explore API integrations",
    href: routes.apiIntegrations,
    icon: (
      <>
        <path d="M12 22v-5" />
        <path d="M9 8V2" />
        <path d="M15 8V2" />
        <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
      </>
    ),
  },
];

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function WhatWeDoSection() {
  return (
    <section
      id="services"
      aria-labelledby="what-we-do-heading"
      style={{
        padding: "clamp(64px, 8vw, 104px) 0",
        background: "#F6F9FF",
        borderTop: "1px solid #E8EDF4",
        borderBottom: "1px solid #E8EDF4",
      }}
    >
      <div
        style={{
          maxWidth: "1240px",
          margin: "0 auto",
          padding: "0 clamp(20px, 4vw, 40px)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "12px 20px",
          }}
        >
          <div style={{ maxWidth: "640px" }}>
            <p
              style={{
                margin: "0",
                fontSize: "14px",
                fontWeight: "600",
                color: "#846E21",
              }}
            >
              What we do
            </p>
            <h2
              id="what-we-do-heading"
              style={{
                margin: "12px 0 0",
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(32px, 4vw, 48px)",
                lineHeight: "1.08",
                letterSpacing: "-0.03em",
                fontWeight: "700",
              }}
            >
              One service, or the whole journey.
            </h2>
          </div>
          <Link
            href={routes.services}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              minHeight: "44px",
              fontSize: "16px",
              fontWeight: "600",
              color: "#846E21",
              textDecoration: "none",
            }}
          >
            See all services
            <ArrowIcon />
          </Link>
        </div>
        <ul
          style={{
            margin: "40px 0 0",
            padding: "0",
            listStyle: "none",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "16px",
          }}
        >
          {WHAT_WE_DO.map((service) => (
            <li
              key={service.title}
              style={{
                padding: "28px",
                background: "#FFFFFF",
                border: service.specialty
                  ? "1px solid rgba(211,175,52,0.55)"
                  : "1px solid #E1E8F2",
                borderRadius: "16px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <span
                  style={{
                    width: "48px",
                    height: "48px",
                    flex: "none",
                    borderRadius: "12px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(211,175,52,0.13)",
                    color: "#846E21",
                  }}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {service.icon}
                  </svg>
                </span>
                {service.specialty ? (
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "999px",
                      background: "rgba(211,175,52,0.16)",
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#6B5A1B",
                    }}
                  >
                    Our specialty
                  </span>
                ) : null}
              </div>
              <h3
                style={{
                  margin: "20px 0 0",
                  fontFamily: "var(--font-heading)",
                  fontSize: "20px",
                  letterSpacing: "-0.02em",
                  fontWeight: "700",
                }}
              >
                {service.title}
              </h3>
              <p
                style={{
                  margin: "10px 0 0",
                  fontSize: "15px",
                  lineHeight: "1.6",
                  color: "#3E4C66",
                }}
              >
                {service.text}
              </p>
              <Link
                href={service.href}
                style={{
                  marginTop: "auto",
                  paddingTop: "18px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  minHeight: "44px",
                  fontSize: "15px",
                  fontWeight: "600",
                  color: "#846E21",
                  textDecoration: "none",
                }}
              >
                {service.link}
                <ArrowIcon />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ACompleteTravelBookingSection() {
  return (
    <section id="work" style={{ padding: "clamp(40px, 6vw, 72px) 0" }}>
      <div
        style={{
          maxWidth: "1240px",
          margin: "0 auto",
          padding: "0 clamp(16px, 4vw, 40px)",
        }}
      >
        <div
          style={{
            borderRadius: "28px",
            background:
              "radial-gradient(80% 120% at 100% 0%, #0C3584 0%, #021A54 60%)",
            color: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "clamp(28px, 5vw, 64px)",
              display: "flex",
              flexWrap: "wrap",
              gap: "clamp(32px, 5vw, 64px)",
              alignItems: "center",
            }}
          >
            <div style={{ flex: "1 1 460px", minWidth: "0" }}>
              <p
                style={{
                  margin: "0",
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "#D3AF34",
                }}
              >
                Featured project · Travel technology
              </p>
              <p
                style={{
                  margin: "18px 0 0",
                  fontFamily: "var(--font-heading)",
                  fontSize: "22px",
                  fontWeight: "700",
                  letterSpacing: "-0.01em",
                }}
              >
                FlyConnect
              </p>
              <h2
                style={{
                  margin: "10px 0 0",
                  fontFamily: "var(--font-heading)",
                  fontSize: "clamp(30px, 3.6vw, 44px)",
                  lineHeight: "1.1",
                  letterSpacing: "-0.03em",
                  fontWeight: "700",
                }}
              >
                A complete travel booking platform, built end to end.
              </h2>
              <p
                style={{
                  margin: "18px 0 0",
                  fontSize: "17px",
                  lineHeight: "1.6",
                  color: "#C9D5EA",
                }}
              >
                A public booking website for customers and a B2B dashboard for
                staff, agents and sub-agents for a UK travel business, with live
                Amadeus flights, Stripe payments, finance tools and reporting.
              </p>
              <div
                style={{
                  marginTop: "26px",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "10px 24px",
                  fontSize: "15px",
                  color: "#E6ECF7",
                }}
              >
                <span>{"✓  Live Amadeus search & booking"}</span>
                <span>{"✓  Stripe checkout & payment links"}</span>
                <span>{"✓  Agent & sub-agent portals"}</span>
                <span>✓  Role-based permissions</span>
                <span>{"✓  Group bookings & queues"}</span>
                <span>{"✓  Refunds, invoices & ledger"}</span>
                <span>✓  Real-time chat</span>
                <span>{"✓  PDF e-tickets & emails"}</span>
              </div>
              <div
                style={{
                  marginTop: "32px",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <LiveProjectLink
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    height: "50px",
                    padding: "0 22px",
                    borderRadius: "10px",
                    background: "#FFFFFF",
                    color: "#021A54",
                    fontSize: "15px",
                    fontWeight: "600",
                    textDecoration: "none",
                  }}
                >
                  View live project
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
                    <path d="M15 3h6v6" />
                    <path d="M10 14 21 3" />
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  </svg>
                </LiveProjectLink>
                <Link
                  href={routes.caseStudies}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    height: "50px",
                    padding: "0 22px",
                    borderRadius: "10px",
                    border: "1px solid rgba(255,255,255,0.28)",
                    color: "#FFFFFF",
                    fontSize: "15px",
                    fontWeight: "600",
                    textDecoration: "none",
                  }}
                >
                  Read the case study
                </Link>
              </div>
            </div>
            {/* The route map, until there is a screenshot to show here. */}
            <div
              aria-hidden="true"
              className="max-site:hidden"
              style={{
                flex: "1 1 380px",
                minWidth: "0",
                minHeight: "300px",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Image
                src="/images/route-map.svg"
                alt=""
                width={1440}
                height={528}
                unoptimized
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: "max(760px, 150%)",
                  maxWidth: "none",
                  height: "auto",
                  transform: "translate(-50%, -50%)",
                  opacity: "0.35",
                  pointerEvents: "none",
                }}
              />
            </div>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              borderTop: "1px solid rgba(255,255,255,0.14)",
            }}
          >
            <div
              style={{
                padding: "28px clamp(24px, 4vw, 48px)",
                borderRight: "1px solid rgba(255,255,255,0.14)",
              }}
            >
              <p
                style={{
                  margin: "0",
                  fontFamily: "var(--font-heading)",
                  fontSize: "38px",
                  fontWeight: "700",
                  letterSpacing: "-0.03em",
                }}
              >
                46
              </p>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "14px",
                  color: "#B4C3E6",
                }}
              >
                Data models
              </p>
            </div>
            <div
              style={{
                padding: "28px clamp(24px, 4vw, 48px)",
                borderRight: "1px solid rgba(255,255,255,0.14)",
              }}
            >
              <p
                style={{
                  margin: "0",
                  fontFamily: "var(--font-heading)",
                  fontSize: "38px",
                  fontWeight: "700",
                  letterSpacing: "-0.03em",
                }}
              >
                14
              </p>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "14px",
                  color: "#B4C3E6",
                }}
              >
                Report types
              </p>
            </div>
            <div
              style={{
                padding: "28px clamp(24px, 4vw, 48px)",
                borderRight: "1px solid rgba(255,255,255,0.14)",
              }}
            >
              <p
                style={{
                  margin: "0",
                  fontFamily: "var(--font-heading)",
                  fontSize: "38px",
                  fontWeight: "700",
                  letterSpacing: "-0.03em",
                }}
              >
                4
              </p>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "14px",
                  color: "#B4C3E6",
                }}
              >
                User roles
              </p>
            </div>
            <div style={{ padding: "28px clamp(24px, 4vw, 48px)" }}>
              <p
                style={{
                  margin: "0",
                  fontFamily: "var(--font-heading)",
                  fontSize: "38px",
                  fontWeight: "700",
                  letterSpacing: "-0.03em",
                }}
              >
                2
              </p>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "14px",
                  color: "#B4C3E6",
                }}
              >
                {"Portals: B2C & B2B"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Shown only when the team has added testimonials for Home (up to 3). */
async function WhatOurClientsSaySection() {
  const { home } = await getSiteContent();
  if (home.length === 0) return null;
  return (
    <section id="testimonials" style={{ padding: "clamp(72px, 9vw, 120px) 0" }}>
      <div
        style={{
          maxWidth: "1240px",
          margin: "0 auto",
          padding: "0 clamp(20px, 4vw, 40px)",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <p
            style={{
              margin: "0",
              fontSize: "14px",
              fontWeight: "600",
              color: "#846E21",
            }}
          >
            Client testimonials
          </p>
          <h2
            style={{
              margin: "12px 0 0",
              fontFamily: "var(--font-heading)",
              fontSize: "clamp(32px, 4vw, 48px)",
              lineHeight: "1.08",
              letterSpacing: "-0.03em",
              fontWeight: "700",
            }}
          >
            What our clients say
          </h2>
        </div>
        <div
          style={{
            // One or two quotes stay a comfortable width, centred.
            maxWidth:
              home.length === 1
                ? "640px"
                : home.length === 2
                  ? "900px"
                  : "none",
            margin: "48px auto 0",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "16px",
          }}
        >
          {home.map((testimonial) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TechStack2Section() {
  return (
    <section
      id="contact"
      style={{
        background:
          "radial-gradient(90% 120% at 0% 100%, #0C3584 0%, #021A54 55%)",
        color: "#FFFFFF",
      }}
    >
      <div
        style={{
          maxWidth: "1240px",
          margin: "0 auto",
          padding: "clamp(64px, 9vw, 112px) clamp(20px, 4vw, 40px)",
          display: "flex",
          flexWrap: "wrap",
          gap: "48px",
          alignItems: "center",
        }}
      >
        <div style={{ flex: "1 1 380px", minWidth: "0" }}>
          <h2
            style={{
              margin: "0",
              fontFamily: "var(--font-heading)",
              fontSize: "clamp(34px, 4.6vw, 56px)",
              lineHeight: "1.05",
              letterSpacing: "-0.035em",
              fontWeight: "700",
            }}
          >
            Ready to build something great?
          </h2>
          <p
            style={{
              margin: "20px 0 0",
              maxWidth: "460px",
              fontSize: "18px",
              lineHeight: "1.6",
              color: "#C9D5EA",
            }}
          >
            Tell us about your project. We reply with next steps, a rough scope
            and an estimate within 5 business days.
          </p>
          <div
            style={{
              marginTop: "32px",
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              fontSize: "16px",
            }}
          >
            <a
              href={contactEmailHref}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "12px",
                minHeight: "44px",
                color: "#FFFFFF",
                textDecoration: "none",
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#D3AF34"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              {contactEmail}
            </a>
            <DemoButton
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "12px",
                minHeight: "44px",
                padding: "0",
                border: "none",
                background: "transparent",
                color: "#FFFFFF",
                font: "inherit",
                fontSize: "16px",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span style={{ display: "inline-flex", color: "#D3AF34" }}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 2v4" />
                  <path d="M16 2v4" />
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <path d="M3 10h18" />
                </svg>
              </span>
              <span>
                Prefer a live walkthrough?{" "}
                <span
                  style={{
                    color: "#D3AF34",
                    fontWeight: "600",
                    textDecoration: "underline",
                    textUnderlineOffset: "3px",
                  }}
                >
                  Book a demo
                </span>
              </span>
            </DemoButton>
          </div>
        </div>
        <div
          id="quote"
          style={{
            flex: "1 1 440px",
            minWidth: "0",
            padding: "clamp(22px, 3vw, 36px)",
            background: "#FFFFFF",
            color: "#021A54",
            borderRadius: "20px",
          }}
        >
          <QuoteForm variant="short" />
        </div>
      </div>
    </section>
  );
}

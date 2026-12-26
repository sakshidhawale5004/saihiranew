import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  image: string;
  badge?: string;
  breadcrumbs?: Array<{ label: string; to?: string }>;
}

export function PageHero({
  eyebrow = "SAIHIRA · Artisanal Snacks",
  title,
  subtitle,
  image,
  badge,
  breadcrumbs = [{ label: "Home", to: "/" }],
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border/80 bg-[#FAF6F0] py-16 sm:py-20 md:py-24">
      {/* Background Editorial Image - Clearly Visible & Appetizing */}
      <img
        src={image}
        alt="Page hero background"
        className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.98] filter"
      />

      {/* Gentle Luminous Warm Scrim + Radial Center Halo for High-Contrast Readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FAF6F0]/78 via-[#FAF6F0]/65 to-[#FAF6F0]/90 backdrop-blur-[1px]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_72%_90%_at_50%_50%,rgba(250,246,240,0.96)_0%,rgba(250,246,240,0.9)_52%,rgba(250,246,240,0.35)_86%,transparent_100%)]" />

      <div className="relative mx-auto max-w-4xl px-6 text-center text-[#2A1810]">
        {/* Breadcrumb Navigation */}
        {breadcrumbs.length > 0 && (
          <nav className="mb-4 flex items-center justify-center gap-2 text-xs uppercase tracking-widest text-[#4A3528] font-semibold">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="flex items-center gap-2">
                {b.to ? (
                  <Link to={b.to} className="transition-colors hover:text-[#8C4A19] font-semibold">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-[#2A1810] font-bold">{b.label}</span>
                )}
                {i < breadcrumbs.length - 1 && <span className="text-[#8C4A19]/75">/</span>}
              </span>
            ))}
          </nav>
        )}

        {/* Eyebrow with Hairline Dashes */}
        {eyebrow && (
          <div className="flex items-center justify-center gap-3 text-[#8C4A19] mb-3">
            <span className="h-px w-8 bg-[#8C4A19]/70" />
            <span className="font-sans text-[0.72rem] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#8C4A19]">
              {eyebrow}
            </span>
            <span className="h-px w-8 bg-[#8C4A19]/70" />
          </div>
        )}

        {/* Title */}
        <h1 className="mt-2 font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-[#2A1810] leading-tight [&_em]:text-[#8C4A19] [&_em]:font-medium">
          {title}
        </h1>

        {/* Subtitle */}
        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl font-sans text-base sm:text-lg font-medium leading-relaxed text-[#3B2A20]">
            {subtitle}
          </p>
        )}

        {/* Clean Heritage Pill */}
        {badge && (
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#8C4A19]/25 bg-[#FAF6F0]/95 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#7C3F12] shadow-xs backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8C4A19]" />
            <span>{badge}</span>
          </div>
        )}
      </div>
    </section>
  );
}

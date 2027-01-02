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
    <section className="relative overflow-hidden border-b border-border/80 bg-[#1A0F08] py-16 sm:py-20 md:py-24">
      {/* Background Editorial Image - Sharp & Clearly Visible */}
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Balanced Warm Espresso Scrim + Gentle Center Focus Halo for Clear Image & Crisp Readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1A0F08]/50 via-[#1A0F08]/36 to-[#1A0F08]/58" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_78%_at_50%_50%,rgba(26,15,8,0.44)_0%,rgba(26,15,8,0.16)_58%,transparent_100%)]" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center text-[#FFF9F2]">
        {/* Breadcrumb Navigation */}
        {breadcrumbs.length > 0 && (
          <nav className="mb-4 flex items-center justify-center gap-2 text-xs uppercase tracking-widest text-[#F5E6D3]/90 font-semibold [text-shadow:0_1px_4px_rgba(0,0,0,0.55)]">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="flex items-center gap-2">
                {b.to ? (
                  <Link to={b.to} className="transition-colors hover:text-[#F4C484] font-semibold">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-[#FFF9F2] font-bold">{b.label}</span>
                )}
                {i < breadcrumbs.length - 1 && <span className="text-[#F4C484]/80">/</span>}
              </span>
            ))}
          </nav>
        )}

        {/* Eyebrow with Hairline Dashes */}
        {eyebrow && (
          <div className="flex items-center justify-center gap-3 text-[#F5CFA0] mb-3 [text-shadow:0_1px_4px_rgba(0,0,0,0.5)]">
            <span className="h-px w-8 bg-[#F4C484]/80" />
            <span className="font-sans text-[0.72rem] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#F5CFA0]">
              {eyebrow}
            </span>
            <span className="h-px w-8 bg-[#F4C484]/80" />
          </div>
        )}

        {/* Title */}
        <h1 className="mt-2 font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-[#FFF9F2] leading-tight [text-shadow:0_2px_12px_rgba(0,0,0,0.5)] [&_em]:text-[#F4C484] [&_em]:font-medium">
          {title}
        </h1>

        {/* Subtitle */}
        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl font-sans text-base sm:text-lg font-medium leading-relaxed text-[#F7EFE4]/95 [text-shadow:0_1px_8px_rgba(0,0,0,0.5)]">
            {subtitle}
          </p>
        )}

        {/* Clean Heritage Pill */}
        {badge && (
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#F4C484]/45 bg-[#1A0F08]/55 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#F6D6AB] shadow-sm backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F4C484]" />
            <span>{badge}</span>
          </div>
        )}
      </div>
    </section>
  );
}

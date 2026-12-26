import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import logoSrc from "@/assets/logo-hd.png";
const logo = { url: logoSrc };
import { useCart } from "@/lib/cart";
import { CATEGORIES } from "@/lib/products";
import { Lock } from "lucide-react";

const nav = [
  { to: "/products", label: "Our Snacks" },
  { to: "/about", label: "Our Story" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
] as const;

const tickerItems = [
  "OUR PRIME SPECIALTY: AUTHENTIC ARTISANAL BHAKHRIS (FLAGSHIP PRODUCT)",
  "100% BAKED CRISPY KHAKHRAS · NEVER DEEP FRIED",
  "50+ SIGNATURE FLAVOURS · WEEKLY FRESH BATCH DISPATCHED",
  "100% HAND-ROLLED & TAWA ROASTED · QUALITY EDIBLE OIL",
  "FREE SHIPPING ACROSS INDIA ON ORDERS ABOVE ₹499",
  "PURE SATTVIK JAIN, GLUTEN-FREE & NO-SALT WELLNESS OPTIONS",
  "ROASTED WITH QUALITY EDIBLE OIL · ZERO ARTIFICIAL PRESERVATIVES",
  "CORPORATE & FESTIVE GIFT HAMPERS WELCOME · HELLO@SAIHIRA.COM",
];

export function Ticker() {
  return (
    <div className="overflow-hidden bg-primary py-2 text-[0.66rem] sm:text-[0.7rem] font-medium uppercase tracking-[0.24em] text-primary-foreground border-b border-primary/20">
      <div className="marquee flex w-max gap-8 whitespace-nowrap">
        {[0, 1].flatMap((j) =>
          tickerItems.map((t, i) => (
            <span key={`${j}-${i}`} className="inline-flex items-center">
              <span>{t}</span>
              <span className="mx-6 text-accent font-bold">✦</span>
            </span>
          )),
        )}
      </div>
    </div>
  );
}

function CartLink() {
  const { count } = useCart();
  return (
    <Link
      to="/cart"
      aria-label={`Shopping Cart with ${count} items`}
      className="relative inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-primary shadow-xs transition-all hover:border-accent hover:text-accent active:scale-95"
    >
      <svg
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
        />
      </svg>
      <span className="hidden sm:inline text-[0.72rem] tracking-wider">Cart</span>
      {count > 0 && (
        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1.5 text-[0.62rem] font-bold text-accent-foreground shadow-xs">
          {count}
        </span>
      )}
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-[#FCFAF7]/95 backdrop-blur-md border-b border-border/70 shadow-xs">
      <Ticker />
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 py-3.5">
        {/* Brand Logo & Title */}
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src={logo.url}
            alt="SAIHIRA Asal – Best in Taste"
            className="h-11 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] text-primary leading-none group-hover:text-accent transition-colors">
              SAIHIRA
            </span>
            <span className="font-sans text-[0.62rem] sm:text-[0.66rem] font-semibold text-accent uppercase tracking-[0.22em] mt-1">
              Asal Gujarati Snacks
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden lg:flex items-center gap-8">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="nav-link text-foreground/80 hover:text-accent py-1 relative transition-colors"
            activeProps={{
              className:
                "nav-link text-accent font-semibold relative after:absolute after:-bottom-1 after:left-0 after:right-0 after:h-0.5 after:bg-accent after:rounded-full",
            }}
          >
            Home
          </Link>

          {/* Our Snacks with Hover Dropdown for all categories */}
          <div className="relative group py-1">
            <Link
              to="/products"
              className="nav-link text-foreground/80 hover:text-accent inline-flex items-center gap-1 transition-colors"
              activeProps={{
                className:
                  "nav-link text-accent font-semibold relative after:absolute after:-bottom-1 after:left-0 after:right-0 after:h-0.5 after:bg-accent after:rounded-full",
              }}
            >
              <span>Our Snacks</span>
              <svg
                className="h-3 w-3 text-muted-foreground transition-transform group-hover:rotate-180"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </Link>

            {/* Dropdown Menu */}
            <div className="invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 absolute top-full left-0 mt-2 w-64 rounded-xl border border-border/80 bg-card p-2 shadow-xl backdrop-blur-md z-50">
              <Link
                to="/products"
                className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-primary hover:bg-accent/10 transition-colors"
              >
                <span>All Varieties (53 Flavours)</span>
                <span className="text-[10px] text-accent font-mono">View All</span>
              </Link>
              <div className="h-px bg-border/60 my-1" />
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to="/products"
                  search={{ c: cat.id as any }}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs text-foreground/80 hover:text-accent hover:bg-accent/5 transition-colors"
                >
                  <span className="truncate">{cat.shortLabel}</span>
                  {cat.isPrime && (
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold shrink-0">
                      Prime
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>

          <Link
            to="/about"
            className="nav-link text-foreground/80 hover:text-accent py-1 relative transition-colors"
            activeProps={{
              className:
                "nav-link text-accent font-semibold relative after:absolute after:-bottom-1 after:left-0 after:right-0 after:h-0.5 after:bg-accent after:rounded-full",
            }}
          >
            Our Story
          </Link>
          <Link
            to="/faq"
            className="nav-link text-foreground/80 hover:text-accent py-1 relative transition-colors"
            activeProps={{
              className:
                "nav-link text-accent font-semibold relative after:absolute after:-bottom-1 after:left-0 after:right-0 after:h-0.5 after:bg-accent after:rounded-full",
            }}
          >
            FAQ
          </Link>
          <Link
            to="/contact"
            className="nav-link text-foreground/80 hover:text-accent py-1 relative transition-colors"
            activeProps={{
              className:
                "nav-link text-accent font-semibold relative after:absolute after:-bottom-1 after:left-0 after:right-0 after:h-0.5 after:bg-accent after:rounded-full",
            }}
          >
            Contact
          </Link>
        </nav>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-3 sm:gap-4">
          <CartLink />
          <Link
            to="/products"
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-sm transition-all duration-300 hover:bg-accent hover:shadow-md active:scale-95"
          >
            Order Now
          </Link>
          <button
            type="button"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-full border border-border/80 bg-card text-primary hover:border-accent hover:text-accent transition-colors"
            onClick={() => setOpen(!open)}
          >
            {open ? (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden border-t border-border bg-card/95 backdrop-blur-md px-6 py-6 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-4">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="font-display text-xl font-medium text-primary hover:text-accent transition-colors py-1"
            >
              Home
            </Link>
            <div>
              <Link
                to="/products"
                onClick={() => setOpen(false)}
                className="font-display text-xl font-medium text-primary hover:text-accent transition-colors py-1 flex items-center justify-between"
              >
                <span>Our Snacks</span>
                <span className="text-xs font-sans text-accent font-semibold">53 Flavours</span>
              </Link>
              <div className="mt-2 pl-3 border-l-2 border-accent/30 grid grid-cols-2 gap-1.5 py-1">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    to="/products"
                    search={{ c: cat.id as any }}
                    onClick={() => setOpen(false)}
                    className="text-xs text-muted-foreground hover:text-accent py-1 truncate"
                  >
                    {cat.shortLabel} {cat.isPrime && "(Prime)"}
                  </Link>
                ))}
              </div>
            </div>
            <Link
              to="/about"
              onClick={() => setOpen(false)}
              className="font-display text-xl font-medium text-primary hover:text-accent transition-colors py-1"
            >
              Our Story
            </Link>
            <Link
              to="/faq"
              onClick={() => setOpen(false)}
              className="font-display text-xl font-medium text-primary hover:text-accent transition-colors py-1"
            >
              FAQ
            </Link>
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="font-display text-xl font-medium text-primary hover:text-accent transition-colors py-1"
            >
              Contact
            </Link>
            <div className="pt-4 border-t border-border/60 flex flex-col gap-3">
              <Link
                to="/products"
                onClick={() => setOpen(false)}
                className="btn-warm justify-center text-center mt-2"
              >
                Order Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <div className="sm:col-span-2">
          <img src={logo.url} alt="SHM Asal" className="h-20 w-auto" />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            Authentic handmade Bhakhris &amp; Khakhras, roasted slowly on cast-iron tawas and made with
            love by SAIHIRA.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs text-accent">
            <span>100% Preservative Free</span>
          </div>
        </div>

        {/* Categories Column */}
        <div className="flex flex-col gap-2 text-sm">
          <span className="eyebrow">Varieties</span>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to="/products"
              search={{ c: cat.id as any }}
              className="transition-colors hover:text-primary text-xs"
            >
              {cat.shortLabel} {cat.isPrime && "(Prime)"}
            </Link>
          ))}
          <Link to="/products" className="transition-colors font-semibold text-accent text-xs mt-1">
            All 53 Varieties →
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <span className="eyebrow">Explore</span>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="transition-colors hover:text-primary">
              {n.label}
            </Link>
          ))}
          <Link to="/cart" className="transition-colors hover:text-primary">
            Cart
          </Link>
        </div>

        <div className="flex flex-col gap-2.5 text-sm">
          <span className="eyebrow">Customer Care</span>
          <Link to="/return-policy" className="transition-colors hover:text-primary">
            Return Policy
          </Link>
          <Link to="/terms" className="transition-colors hover:text-primary">
            Terms & Conditions
          </Link>
          <Link to="/privacy" className="transition-colors hover:text-primary">
            Privacy Policy
          </Link>
          <Link to="/faq" className="transition-colors hover:text-primary">
            FAQ & Support
          </Link>
          <Link
            to="/admin"
            className="transition-colors text-accent hover:underline flex items-center gap-1 font-medium"
          >
            <span>Staff Admin CRM</span>
            <Lock className="h-3 w-3 text-muted-foreground" />
          </Link>
        </div>

        <div className="text-sm text-muted-foreground">
          <span className="eyebrow">Say hello</span>
          <a
            href="mailto:hello@saihira.com"
            className="mt-2 block font-medium text-primary hover:text-accent transition-colors"
          >
            hello@saihira.com
          </a>
          <a
            href="mailto:ru@saihira.in"
            className="mt-0.5 block font-medium text-primary hover:text-accent transition-colors"
          >
            ru@saihira.in
          </a>
          <a
            href="tel:+919820711124"
            className="mt-1 block font-medium text-primary hover:text-accent transition-colors"
          >
            +91 98207 11124
          </a>
          <p className="mt-1">Mumbai, Maharashtra, India</p>
          <p className="mt-3 text-xs text-muted-foreground">Pan-India Express Shipping Available</p>
        </div>
      </div>
      <div className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} SAIHIRA · SHM Asal. Best in Taste. All rights reserved.
      </div>
    </footer>
  );
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e?.isIntersecting && (setShown(true), io.disconnect()),
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "reveal-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`tilt ${className}`}>{children}</div>;
}

export function PageTitle({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: string;
}) {
  return (
    <div className="border-b border-border bg-secondary py-14 text-center">
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="mt-3 text-5xl md:text-6xl">{title}</h1>
      {sub && <p className="mx-auto mt-4 max-w-xl text-muted-foreground">{sub}</p>}
    </div>
  );
}

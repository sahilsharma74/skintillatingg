"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isFestiveSeasonActive } from "@/lib/festive";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showFestive, setShowFestive] = useState(false);
  const [greeting, setGreeting] = useState<{ label: string; timer: string }>({
    label: "",
    timer: "",
  });
  const pathname = usePathname();

  useEffect(() => {
    if (!isFestiveSeasonActive()) return;
    setShowFestive(true);

    const christmasStart = new Date("2026-12-25T00:00:00+05:30").getTime();
    const christmasEnd = new Date("2026-12-26T00:00:00+05:30").getTime();
    const newYearStart = new Date("2027-01-01T00:00:00+05:30").getTime();

    const formatCountdown = (diffMs: number) => {
      const totalSec = Math.max(0, Math.floor(diffMs / 1000));
      const d = Math.floor(totalSec / 86400);
      const h = Math.floor((totalSec % 86400) / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      const pad = (n: number) => String(n).padStart(2, "0");
      return d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s` : `${pad(h)}h ${pad(m)}m ${pad(s)}s`;
    };

    const updateGreeting = () => {
      const now = Date.now();
      if (!isFestiveSeasonActive(now)) {
        setShowFestive(false);
        return;
      }
      if (now < christmasStart) {
        setGreeting({
          label: "Season’s Greetings from Skintillatingg • Christmas in",
          timer: formatCountdown(christmasStart - now),
        });
      } else if (now < christmasEnd) {
        setGreeting({
          label: "Merry Christmas from Dr. Akshaya Jain & Skintillatingg • New Year in",
          timer: formatCountdown(newYearStart - now),
        });
      } else if (now < newYearStart) {
        setGreeting({
          label: "Warm Holiday Wishes from Skintillatingg • 2027 in",
          timer: formatCountdown(newYearStart - now),
        });
      } else {
        setGreeting({
          label: "Happy New Year 2027 from Dr. Akshaya Jain & Skintillatingg",
          timer: "",
        });
      }
    };

    updateGreeting();
    const interval = setInterval(updateGreeting, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isHomeActive = pathname === "/";
  const isJourneyActive = pathname?.startsWith("/journey");
  const isTreatmentsActive = pathname?.startsWith("/treatments");
  const isTechnologyActive = pathname?.startsWith("/technology");
  const isTrainingActive = pathname?.startsWith("/training");
  const isCareerActive = pathname?.startsWith("/career");
  const isTeamActive = pathname?.startsWith("/team");
  const isGalleryActive = pathname?.startsWith("/gallery");
  const isContactActive = pathname?.startsWith("/contact");

  const navLinks = [
    { name: "HOME", href: "/", active: isHomeActive },
    { name: "OUR JOURNEY", href: "/journey", active: isJourneyActive },
    { name: "TREATMENTS", href: "/treatments", active: isTreatmentsActive },
    { name: "GALLERY", href: "/gallery", active: isGalleryActive },
    { name: "TECHNOLOGY", href: "/technology", active: isTechnologyActive },
    { name: "TRAINING", href: "/training", active: isTrainingActive },
    { name: "CAREER", href: "/career", active: isCareerActive },
    { name: "TEAM", href: "/team", active: isTeamActive },
    { name: "CONTACT", href: "/contact", active: isContactActive },
  ];

  const allMobileNavLinks = navLinks;

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isScrolled
        ? "bg-[#1C3329]/95 backdrop-blur-md border-b border-[#AEB9A9]/25 shadow-xl py-0"
        : "bg-[#1C3329]/90 backdrop-blur-sm border-b border-[#F5F5DC]/12 py-0"
        }`}
    >
      {/* Christmas Greeting & Live Countdown Timer (Auto-expires after Jan 2, 2027) */}
      {showFestive && greeting.label && (
        <div className="bg-[#17251E] border-b border-[#C9A227]/25 px-4 py-1 text-center flex items-center justify-center gap-2">
          <span aria-hidden="true" className="text-[#C9A227] text-[10px]">✦</span>
          <p className="font-label-caps text-[10px] sm:text-[11px] tracking-[0.12em] text-[#DFC06B] font-medium">
            {greeting.label}
            {greeting.timer && (
              <span className="ml-1.5 text-[#F5F5DC] font-semibold tabular-nums">
                {greeting.timer}
              </span>
            )}
          </p>
          <span aria-hidden="true" className="text-[#C9A227] text-[10px]">✦</span>
        </div>
      )}
      <div
        className={`max-w-[1440px] mx-auto px-4 sm:px-6 xl:px-8 flex items-center justify-between transition-all duration-500 ${isScrolled ? "h-[70px]" : "h-[82px]"
          }`}
      >
        {/* 1. BRAND AREA — LEFT */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="relative shrink-0">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5IT4xEX-nvIObGYulKr08O8x4bOuSASpr56qk65b6U9022MEjcZvRcqb0CKERo1tP4B1J9WA4oRGLCSjAg6KALbhwDgcSsdZNiusRA7HDmBijlJYhhGL8Cr5lPLR85NIlzPf0Hxhh1ssPAdrnx91V4oj2xI8hOWHia1uHuIifMt92W7Q--2makgCx7JZOKjEJ6G95GfbUQ0DxZWIRX_rH7hP00kA1M-teY_CBlB1U6HqgR6kRS-HIBz8h1nOdhilV"
              alt="Skintillatingg Logo"
              className="h-10 sm:h-11 lg:h-[48px] w-auto object-contain group-hover:opacity-90 transition-opacity"
            />
            {showFestive && (
              <svg
                aria-hidden="true"
                viewBox="0 0 36 28"
                className="w-6 h-5 sm:w-7 sm:h-5 absolute -top-2.5 -left-1.5 -rotate-12 pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
              >
                {/* Velvet crimson/burgundy cap */}
                <path d="M6 19 C9 7, 21 3, 29 9 C24 12, 23 16, 25 19 Z" fill="#8B1E24" stroke="#C9A227" strokeWidth="0.9" />
                {/* Warm cream fur brim */}
                <rect x="4" y="18" width="23" height="5.5" rx="2.75" fill="#F5F5DC" stroke="#C9A227" strokeWidth="0.7" />
                {/* Cream pom-pom */}
                <circle cx="30" cy="10" r="3.2" fill="#F5F5DC" stroke="#C9A227" strokeWidth="0.7" />
              </svg>
            )}
          </div>
          <div className="flex flex-col justify-center">
            <span className="font-display text-[19px] sm:text-[21px] lg:text-[22px] leading-none tracking-tight text-[#F5F5DC] inline-flex items-center gap-1.5">
              <span>Skintillatingg</span>
              {showFestive && (
                <span aria-hidden="true" className="text-[#C9A227] text-[10px] leading-none opacity-90">
                  ✦
                </span>
              )}
            </span>
            <span className="font-label-caps text-xs tracking-[0.16em] text-[#AEB9A9] mt-1 font-medium leading-none">
              Dr. Akshaya Jain
            </span>
          </div>
        </Link>

        {/* 2. NAVIGATION — CENTER (DESKTOP / LARGE TABLET) */}
        <nav className="hidden lg:flex items-center gap-2 xl:gap-3.5 2xl:gap-5">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`font-label-caps text-[11px] xl:text-xs tracking-[0.06em] xl:tracking-[0.1em] uppercase transition-all duration-300 relative py-2 font-medium shrink-0 group ${link.active
                ? "text-[#F5F5DC] font-semibold"
                : "text-[#F5F5DC]/75 hover:text-[#F5F5DC]"
                }`}
            >
              <span>{link.name}</span>
              {/* Active / Hover Gold Indicator Line */}
              <span
                className={`absolute bottom-0 left-0 h-[1.5px] bg-[#C9A227] rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${link.active ? "w-full opacity-100" : "w-0 opacity-0 group-hover:w-full group-hover:opacity-50"
                  }`}
              />
            </Link>
          ))}
        </nav>

        {/* 3. CTA & LOCATION — RIGHT */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <Link
            href="/book-consultation"
            className="bg-[#F5F5DC] text-[#17251E] hover:bg-[#EBE9DA] hover:shadow-[0_4px_16px_rgba(201,162,39,0.25)] hover:scale-[1.02] active:scale-[0.98] font-label-caps text-xs tracking-[0.12em] px-4 xl:px-5 py-2.5 rounded-[3px] font-semibold transition-all duration-300 text-center shadow-sm shrink-0"
          >
            Book Consultation
          </Link>
          <a
            href="https://maps.app.goo.gl/vHCFQtg7rckRQ3mY8"
            target="_blank"
            rel="noopener noreferrer"
            title="View Skintillatingg Clinic on Google Maps"
            className="font-label-caps text-xs tracking-[0.12em] uppercase text-[#F5F5DC]/90 hover:text-[#C9A227] underline underline-offset-4 decoration-[#C9A227] transition-colors font-medium shrink-0"
          >
            Pune
          </a>
        </div>

        {/* MOBILE MENU TOGGLE BUTTON */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden text-[#F5F5DC] p-2 focus:outline-none flex items-center justify-center rounded-md hover:bg-[#F5F5DC]/10 transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          <span className="material-symbols-outlined text-2xl">
            {mobileMenuOpen ? "close" : "menu"}
          </span>
        </button>
      </div>

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#1C3329] border-b border-[#F5F5DC]/12 px-6 py-6 space-y-5 animate-in slide-in-from-top-2 duration-300">
          <nav className="flex flex-col space-y-1">
            {allMobileNavLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`font-label-caps text-xs tracking-[0.16em] uppercase py-3 border-b border-[#F5F5DC]/10 flex items-center justify-between ${link.active
                  ? "text-[#F5F5DC] font-semibold text-[#C9A227]"
                  : "text-[#F5F5DC]/80 hover:text-[#F5F5DC]"
                  }`}
              >
                <span>{link.name}</span>
                {link.active && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227]" />
                )}
              </Link>
            ))}
          </nav>
          <div className="pt-2 flex items-center gap-4">
            <Link
              href="/book-consultation"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 bg-[#F5F5DC] text-[#17251E] font-label-caps text-xs tracking-[0.14em] py-3 rounded-[3px] hover:bg-[#F5F5DC]/90 transition-colors text-center block font-semibold shadow-md"
            >
              Book Consultation
            </Link>
            <a
              href="https://maps.app.goo.gl/vHCFQtg7rckRQ3mY8"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label-caps text-xs tracking-[0.14em] uppercase text-[#F5F5DC]/90 hover:text-[#C9A227] underline underline-offset-4 decoration-[#C9A227] py-1.5 transition-colors font-medium shrink-0"
            >
              Pune
            </a>
          </div>
        </div>
      )}

      {/* Glowing Christmas Hanging Veil Lights Between Header & Main Page */}
      {showFestive && (
        <div
          aria-hidden="true"
          className="festive-snowfall-overlay absolute left-0 right-0 -bottom-[42px] h-[44px] pointer-events-none overflow-hidden select-none z-40"
        >
          <svg
            viewBox="0 0 1440 44"
            preserveAspectRatio="xMidYMin slice"
            className="w-full h-full block"
          >
            {/* Point-to-point catenary swags (6 graceful arcs across 1440px) */}
            <path
              d="M0,2 Q120,24 240,2 Q360,24 480,2 Q600,24 720,2 Q840,24 960,2 Q1080,24 1200,2 Q1320,24 1440,2"
              fill="none"
              stroke="#C9A227"
              strokeOpacity="0.5"
              strokeWidth="1.2"
            />
            {/* Secondary delicate upper wire for layered veil depth */}
            <path
              d="M0,2 Q120,14 240,2 Q360,14 480,2 Q600,14 720,2 Q840,14 960,2 Q1080,14 1200,2 Q1320,14 1440,2"
              fill="none"
              stroke="#DFC06B"
              strokeOpacity="0.28"
              strokeWidth="0.8"
            />
            {/* Anchor pins at each swag point */}
            {[0, 240, 480, 720, 960, 1200, 1440].map((px) => (
              <circle key={`pin-${px}`} cx={px} cy={2.5} r={2.2} fill="#C9A227" fillOpacity={0.85} />
            ))}
            {/* Hanging veil strands + glowing bulbs along each swag */}
            {Array.from({ length: 36 }, (_, i) => {
              const segWidth = 240;
              const segIndex = Math.floor(i / 6);
              const localStep = (i % 6) + 0.5;
              const t = localStep / 6;
              const x = segIndex * segWidth + t * segWidth;
              // Quadratic Bezier Y on the catenary swag at parameter t: (1-t)^2*2 + 2(1-t)t*24 + t^2*2
              const swagY = 2 * (1 - t) * (1 - t) + 2 * (1 - t) * t * 24 + t * t * 2;
              // Varying vertical veil drop lengths
              const dropHeights = [8, 16, 11, 20, 13, 9];
              const drop = dropHeights[i % dropHeights.length];
              const bulbY = Math.min(swagY + drop, 39);
              const colors = ["#FFE89E", "#D9383A", "#38A169", "#F5F5DC"];
              const color = colors[i % colors.length];
              const cls =
                i % 3 === 0
                  ? "festive-bulb-a"
                  : i % 3 === 1
                  ? "festive-bulb-b"
                  : "festive-bulb-c";
              return (
                <g key={i} style={{ color }} className={cls}>
                  <line
                    x1={x}
                    y1={swagY}
                    x2={x}
                    y2={bulbY - 3}
                    stroke="#C9A227"
                    strokeOpacity="0.45"
                    strokeWidth="0.75"
                  />
                  <rect x={x - 1.4} y={bulbY - 4} width={2.8} height={2.5} rx={0.5} fill="#8C6D1F" />
                  <circle cx={x} cy={bulbY} r={5} fill={color} fillOpacity={0.22} />
                  <circle cx={x} cy={bulbY} r={2.3} fill={color} />
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </header>
  );
}

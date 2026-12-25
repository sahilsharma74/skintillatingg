"use client";

import { useEffect, useState } from "react";
import { isFestiveSeasonActive } from "@/lib/festive";

interface Particle {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  driftX: string;
  kind: "dot" | "sparkle" | "snowflake";
}

// 26 deterministic particles (within 20–28) for a refined, low-density snowfall
const PARTICLES: Particle[] = Array.from({ length: 26 }, (_, i) => ({
  id: i,
  left: `${((i * 3.85 + (i % 3) * 1.7) % 96) + 2}%`,
  size: i % 6 === 0 ? 12 : i % 4 === 0 ? 9 : i % 2 === 0 ? 4 : 3,
  duration: `${16 + (i % 7) * 2.2}s`,
  delay: `-${((i * 2.5) % 18).toFixed(1)}s`,
  opacity: 0.25 + (i % 4) * 0.09,
  driftX: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 6)}px`,
  kind: i % 6 === 0 ? "snowflake" : i % 4 === 0 ? "sparkle" : "dot",
}));

export default function LuxuryFestiveOverlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isFestiveSeasonActive()) return;

    document.documentElement.dataset.festive = "true";

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mediaQuery.matches) {
      setVisible(true);
    }

    const handleChange = (e: MediaQueryListEvent) => {
      setVisible(!e.matches && isFestiveSeasonActive());
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      delete document.documentElement.dataset.festive;
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="festive-snowfall-overlay fixed inset-0 pointer-events-none z-40 overflow-hidden select-none"
    >
      {/* Falling champagne-gold particles, sparkles & snowflakes */}
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="festive-particle absolute -top-6"
          style={
            {
              left: p.left,
              opacity: p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--drift-x": p.driftX,
            } as React.CSSProperties
          }
        >
          {p.kind === "snowflake" ? (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#E5C878"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="drop-shadow-[0_0_4px_rgba(201,162,39,0.45)]"
            >
              <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
            </svg>
          ) : p.kind === "sparkle" ? (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              fill="#DFC06B"
              className="drop-shadow-[0_0_4px_rgba(201,162,39,0.45)]"
            >
              <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
            </svg>
          ) : (
            <span
              className="block rounded-full bg-[#DFC06B]"
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                boxShadow: "0 0 6px rgba(201, 162, 39, 0.45)",
              }}
            />
          )}
        </span>
      ))}

      {/* 3D-Shaded Hanging Ornaments (Top Corners, below header) */}
      <div className="hidden sm:block absolute top-[72px] left-5 pointer-events-none festive-ornament-sway opacity-80">
        <svg width="28" height="64" viewBox="0 0 28 64" fill="none">
          <defs>
            <radialGradient id="ornamentGold3D" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFF3C4" />
              <stop offset="45%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#7A5C12" />
            </radialGradient>
          </defs>
          <line x1="14" y1="0" x2="14" y2="34" stroke="#C9A227" strokeWidth="1" strokeOpacity="0.7" />
          <rect x="11" y="32" width="6" height="4" rx="1" fill="#C9A227" />
          <circle cx="14" cy="47" r="11" fill="url(#ornamentGold3D)" />
          <ellipse cx="10.5" cy="43" rx="3" ry="1.8" transform="rotate(-25 10.5 43)" fill="#FFFFFF" fillOpacity="0.45" />
        </svg>
      </div>
      <div
        className="hidden sm:block absolute top-[72px] right-5 pointer-events-none festive-ornament-sway opacity-80"
        style={{ animationDelay: "-2.7s" }}
      >
        <svg width="26" height="58" viewBox="0 0 26 58" fill="none">
          <defs>
            <radialGradient id="ornamentCrimson3D" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#E06D75" />
              <stop offset="45%" stopColor="#8B1E24" />
              <stop offset="100%" stopColor="#420B0E" />
            </radialGradient>
          </defs>
          <line x1="13" y1="0" x2="13" y2="30" stroke="#C9A227" strokeWidth="1" strokeOpacity="0.7" />
          <rect x="10" y="28" width="6" height="4" rx="1" fill="#C9A227" />
          <circle cx="13" cy="42" r="10" fill="url(#ornamentCrimson3D)" stroke="#C9A227" strokeWidth="0.6" />
          <ellipse cx="9.8" cy="38.5" rx="2.8" ry="1.6" transform="rotate(-25 9.8 38.5)" fill="#FFFFFF" fillOpacity="0.4" />
        </svg>
      </div>

      {/* Small 3D-Shaded Reindeer Gliding Across the Viewport */}
      <div className="festive-reindeer-track absolute bottom-7 sm:bottom-9 left-0 pointer-events-none">
        <div className="festive-reindeer-body relative flex items-center">
          {/* Stardust trail behind reindeer */}
          <span className="w-1.5 h-1.5 rounded-full bg-[#DFC06B]/70 blur-[0.5px] -mr-1" />
          <span className="w-1 h-1 rounded-full bg-[#F5F5DC]/60 -ml-3 mr-2 mt-2" />
          <svg
            width="76"
            height="56"
            viewBox="0 0 96 72"
            fill="none"
            className="w-16 h-12 sm:w-20 sm:h-14 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
          >
            <defs>
              <linearGradient id="reindeerBody3D" x1="20%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="#F2D785" />
                <stop offset="45%" stopColor="#C9A227" />
                <stop offset="100%" stopColor="#7C5D14" />
              </linearGradient>
              <linearGradient id="reindeerBelly3D" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#C9A227" stopOpacity="0.2" />
              </linearGradient>
            </defs>
            {/* Back legs (darker for 3D depth) */}
            <path d="M31 44 L24 61 L27 62 L35 45 Z" fill="#6E5211" />
            <path d="M55 43 L62 60 L65 59 L59 42 Z" fill="#6E5211" />
            {/* Tail */}
            <path d="M22 36 Q16 32 18 28 Q23 30 25 35 Z" fill="#F5F5DC" />
            {/* Main 3D sculpted torso */}
            <path
              d="M24 38 C24 31, 35 29, 48 31 C56 32, 62 28, 66 22 L72 24 C69 32, 65 40, 56 44 C45 48, 30 47, 24 38 Z"
              fill="url(#reindeerBody3D)"
            />
            {/* Specular 3D highlight */}
            <path
              d="M29 36 C33 32, 43 31, 53 33 C47 36, 36 37, 29 36 Z"
              fill="url(#reindeerBelly3D)"
            />
            {/* Front legs (brighter foreground for 3D depth) */}
            <path d="M36 44 L31 63 L34 64 L40 45 Z" fill="url(#reindeerBody3D)" />
            <path d="M58 41 L69 57 L72 55 L62 39 Z" fill="url(#reindeerBody3D)" />
            {/* Neck & Head */}
            <path
              d="M64 25 C67 16, 73 14, 80 16 C84 17, 86 20, 84 23 C81 25, 76 25, 71 27 Z"
              fill="url(#reindeerBody3D)"
            />
            {/* Ear */}
            <path d="M70 16 L66 11 L72 13 Z" fill="#DFC06B" />
            {/* 3D Antlers */}
            <path
              d="M72 15 C71 9, 66 5, 62 3 M68 9 L72 5 M75 15 C77 8, 82 5, 86 4 M80 9 L81 4"
              stroke="#E9CE7E"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Crimson velvet collar & gold bell */}
            <path d="M63 24 Q68 27 72 25" stroke="#8B1E24" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="71" cy="27.5" r="2" fill="#FFF2B2" stroke="#C9A227" strokeWidth="0.6" />
            {/* Subtle ruby nose */}
            <circle cx="84.5" cy="20" r="2" fill="#B91C1C" />
            <circle cx="84" cy="19.4" r="0.6" fill="#FCA5A5" />
          </svg>
        </div>
      </div>

      {/* Subtle Bottom Snow Pile Collecting Along the Viewport Edge */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
        {/* Delicate Pine & Gold Bauble Corner Accent (Bottom Left) */}
        <svg
          viewBox="0 0 120 44"
          className="w-24 sm:w-32 h-auto absolute bottom-1 left-2 opacity-65"
          fill="none"
        >
          <path
            d="M4 38 C22 30, 42 26, 66 28 M16 34 C26 24, 38 20, 50 22 M10 36 C16 26, 22 18, 30 14"
            stroke="#3C5A46"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="3.5" fill="#8B1E24" stroke="#C9A227" strokeWidth="0.9" />
          <circle cx="42" cy="27" r="2.8" fill="#C9A227" />
          <circle cx="14" cy="31" r="2.2" fill="#DFC06B" />
        </svg>

        {/* Soft Layered Snowdrift Mounds */}
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className="w-full h-5 sm:h-7 block"
        >
          <defs>
            <linearGradient id="snowPileBack" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DFC06B" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#F5F5DC" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id="snowPileFront" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F5F5DC" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#F5F5DC" stopOpacity="0.52" />
            </linearGradient>
          </defs>
          <path
            d="M0,26 Q180,8 360,24 T720,22 T1080,26 T1440,18 L1440,48 L0,48 Z"
            fill="url(#snowPileBack)"
          />
          <path
            d="M0,34 Q140,18 300,32 T640,30 T980,34 T1300,24 Q1380,22 1440,30 L1440,48 L0,48 Z"
            fill="url(#snowPileFront)"
          />
        </svg>
      </div>
    </div>
  );
}
